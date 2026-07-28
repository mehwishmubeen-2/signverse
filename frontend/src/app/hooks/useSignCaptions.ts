// frontend/src/app/hooks/useSignCaptions.ts
import { useEffect, useRef } from "react";
import type React from "react";
import { useRoomContext } from "@livekit/components-react";
import * as ort from "onnxruntime-web";
import { Hands } from "@mediapipe/hands";
import type { CaptionMessage } from "../types/video";

ort.env.wasm.wasmPaths = "/";
ort.env.wasm.numThreads = 1;

async function getSession(): Promise<ort.InferenceSession> {
  console.log("[sign-captions] Loading ONNX model...");
  const session = await ort.InferenceSession.create("/asl_rf_model.onnx", {
    executionProviders: ["wasm"],
  });
  console.log("[sign-captions] ✅ Model loaded, inputs:", session.inputNames, "outputs:", session.outputNames);
  return session;
}

async function getLabels(): Promise<Record<string, string>> {
  console.log("[sign-captions] Fetching labels.json...");
  const res  = await fetch("/labels.json");
  const data: { label_map?: Record<string, string>; classes?: string[] } = await res.json();
  const labels: Record<string, string> = {};
  if (data.label_map)      Object.assign(labels, data.label_map);
  else if (data.classes)   data.classes.forEach((c, i) => { labels[String(i)] = c; });
  console.log("[sign-captions] ✅ Labels loaded:", labels);
  return labels;
}

// ── Tuning constants ──────────────────────────────────────────────────────────
const SMOOTH_N              = 4;
const HOLD_FRAMES_REQUIRED  = 6;
const COOLDOWN_FRAMES       = 15;
const CONFIDENCE_THRESHOLD  = 0.3;
const NO_HAND_MS_WORD_BREAK = 1200;
const NO_HAND_MS_SENT_BREAK = 4000;

// ── Landmark normalisation ────────────────────────────────────────────────────
// No mirror here — we unmirror at the canvas level before sending to MediaPipe
function extractFeatures(
  landmarks: Array<{ x: number; y: number; z: number }>
): Float32Array {
  const coords = landmarks.map((lm) => [lm.x, lm.y, lm.z]);
  const [wx, wy, wz] = coords[0];
  for (let i = 0; i < 21; i++) {
    coords[i][0] -= wx;
    coords[i][1] -= wy;
    coords[i][2] -= wz;
  }
  let scale = 1e-6;
  for (let i = 0; i < 21; i++)
    for (let j = 0; j < 3; j++)
      if (Math.abs(coords[i][j]) > scale) scale = Math.abs(coords[i][j]);
  const feat = new Float32Array(63);
  let idx = 0;
  for (let i = 0; i < 21; i++) {
    feat[idx++] = coords[i][0] / scale;
    feat[idx++] = coords[i][1] / scale;
    feat[idx++] = coords[i][2] / scale;
  }
  return feat;
}

// ── Draw landmarks ────────────────────────────────────────────────────────────
// Mirror landmarks back for display so they match the mirrored video on screen
const HAND_CONNECTIONS = [
  [0,1],[1,2],[2,3],[3,4],
  [0,5],[5,6],[6,7],[7,8],
  [0,9],[9,10],[10,11],[11,12],
  [0,13],[13,14],[14,15],[15,16],
  [0,17],[17,18],[18,19],[19,20],
  [5,9],[9,13],[13,17],
];

function drawLandmarks(
  canvas: HTMLCanvasElement | null,
  videoEl: HTMLVideoElement | null,
  landmarks: Array<{ x: number; y: number }> | null
) {
  if (!canvas || !videoEl) return;
  canvas.width  = videoEl.videoWidth  || 640;
  canvas.height = videoEl.videoHeight || 480;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!landmarks?.length) return;

  const W = canvas.width, H = canvas.height;
  // Mirror landmarks back for display — canvas shows mirrored video
  const pts = landmarks.map((p) => ({ x: W - p.x * W, y: p.y * H }));

  ctx.strokeStyle = "rgba(255,165,0,0.85)";
  ctx.lineWidth   = 2;
  HAND_CONNECTIONS.forEach(([a, b]) => {
    ctx.beginPath();
    ctx.moveTo(pts[a].x, pts[a].y);
    ctx.lineTo(pts[b].x, pts[b].y);
    ctx.stroke();
  });
  pts.forEach((p, i) => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, i === 0 ? 7 : 4, 0, Math.PI * 2);
    ctx.fillStyle = i === 0 ? "#facc15" : "#00ffff";
    ctx.fill();
  });
}

// ─────────────────────────────────────────────────────────────────────────────

export const useSignCaptions = (
  videoEl: HTMLVideoElement | null,
  enabled: boolean,
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  onCaptionUpdate: (msg: CaptionMessage) => void,
  onStatus?: (status: "loading" | "ready" | "detecting" | "error") => void,
  onLetterPreview?: (letter: string | null) => void
) => {
  const room = useRoomContext();

  const sessionRef         = useRef<ort.InferenceSession | null>(null);
  const labelsRef          = useRef<Record<string, string>>({});
  const inputNameRef       = useRef<string>("float_input");
  const handsRef           = useRef<Hands | null>(null);
  const rafIdRef           = useRef<number | null>(null);
  const offscreenCanvasRef = useRef<HTMLCanvasElement | null>(null); // for unmirroring

  const smoothBufRef       = useRef<string[]>([]);
  const holdLabelRef       = useRef<string | null>(null);
  const holdCountRef       = useRef(0);
  const cooldownRef        = useRef(0);
  const lastStatusRef      = useRef<string>("");
  const lastPreviewRef     = useRef<string | null>(null);

  const currentWordRef     = useRef<string>("");
  const sentenceRef        = useRef<string>("");
  const committedLetterRef = useRef<string | null>(null);
  const wordTimerRef       = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sentenceTimerRef   = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Helpers ───────────────────────────────────────────────────────────────
  const emitStatus = (s: "loading"|"ready"|"detecting"|"error") => {
    if (lastStatusRef.current === s) return;
    lastStatusRef.current = s;
    onStatus?.(s);
  };

  const emitPreview = (letter: string | null) => {
    if (lastPreviewRef.current === letter) return;
    lastPreviewRef.current = letter;
    onLetterPreview?.(letter);
  };

  const broadcast = (text: string, isFinal: boolean) => {
    const msg: CaptionMessage = {
      topic: "caption",
      type: "sign",
      text,
      isFinal,
      identity: room.localParticipant.identity,
    };
    onCaptionUpdate(msg);
    try {
      room.localParticipant.publishData(
        new TextEncoder().encode(JSON.stringify(msg)),
        { reliable: true, topic: "caption" }
      );
    } catch (err) {
      console.error("[sign-captions] broadcast failed:", err);
    }
  };

  const commitWord = () => {
    if (!currentWordRef.current) return;
    sentenceRef.current = (sentenceRef.current + " " + currentWordRef.current).trim();
    currentWordRef.current = "";
    committedLetterRef.current = null;
    broadcast(sentenceRef.current, true);
    // Restart sentence clear timer after each word
    if (sentenceTimerRef.current) clearTimeout(sentenceTimerRef.current);
    sentenceTimerRef.current = setTimeout(commitSentence, NO_HAND_MS_SENT_BREAK);
  };

  const commitSentence = () => {
    sentenceRef.current = "";
    currentWordRef.current = "";
    emitPreview(null);
    broadcast("", true); // empty string clears caption on all screens
  };

  const resetTimers = () => {
    if (wordTimerRef.current)     clearTimeout(wordTimerRef.current);
    if (sentenceTimerRef.current) clearTimeout(sentenceTimerRef.current);
    wordTimerRef.current     = setTimeout(commitWord,     NO_HAND_MS_WORD_BREAK);
    sentenceTimerRef.current = setTimeout(commitSentence, NO_HAND_MS_SENT_BREAK);
  };

  // ── Main effect ────────────────────────────────────────────────────────────
  useEffect(() => {
    console.log("[sign-captions] effect fired:", { enabled, hasVideo: !!videoEl });
    if (!enabled || !videoEl) return;
    console.log("[sign-captions] ✅ Starting init, readyState:", videoEl.readyState);

    let cancelled  = false;
    let frameCount = 0;

    // ── Create offscreen canvas for unmirroring ──────────────────────────────
    // LiveKit mirrors the local video for display — we flip it back here
    // so MediaPipe gets unmirrored frames matching the model's training data
    const offscreen = document.createElement("canvas");
    offscreenCanvasRef.current = offscreen;
    const offCtx = offscreen.getContext("2d")!;

    const init = async () => {
      emitStatus("loading");

      // Step 1: Load labels
      console.log("[sign-captions] Step 1: loading labels...");
      try {
        labelsRef.current = await getLabels();
        console.log("[sign-captions] Step 1 ✅ labels count:", Object.keys(labelsRef.current).length);
      } catch (err) {
        console.error("[sign-captions] ❌ Step 1 FAILED:", err);
        emitStatus("error");
        return;
      }

      if (cancelled) return;

      // Step 2: Load ONNX model
      console.log("[sign-captions] Step 2: loading model...");
      try {
        const session        = await getSession();
        sessionRef.current   = session;
        inputNameRef.current = session.inputNames[0];
        console.log("[sign-captions] Step 2 ✅ inputName:", inputNameRef.current);
        emitStatus("ready");
      } catch (err) {
        console.error("[sign-captions] ❌ Step 2 FAILED:", err);
        emitStatus("error");
        return;
      }

      if (cancelled) return;

      // Step 3: Init MediaPipe Hands
      console.log("[sign-captions] Step 3: init MediaPipe...");
      if (!handsRef.current) {
        const hands = new Hands({
          locateFile: (file: string) =>
            `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
        });
        hands.setOptions({
          maxNumHands: 1,
          modelComplexity: 1,
          minDetectionConfidence: 0.4,
          minTrackingConfidence: 0.4,
        });

        hands.onResults(async (results: any) => {
          if (cancelled) return;

          const lmList: Array<Array<{ x: number; y: number; z: number }>> | undefined =
            results.multiHandLandmarks;

          // No hand detected
          if (!lmList || lmList.length === 0) {
            drawLandmarks(canvasRef.current, videoEl, null);
            emitPreview(null);
            emitStatus("ready");
            holdLabelRef.current = null;
            holdCountRef.current = 0;
            if (cooldownRef.current > 0) cooldownRef.current--;
            return;
          }

          // Hand detected — draw landmarks mirrored for display
          drawLandmarks(canvasRef.current, videoEl, lmList[0] as any);
          emitStatus("detecting");
          resetTimers();

          // Throttle: every other frame
          frameCount++;
          if (frameCount % 2 !== 0) return;
          if (!sessionRef.current) return;

          // Run inference with unmirrored landmarks
          const features = extractFeatures(lmList[0]);

          try {
            const tensor    = new ort.Tensor("float32", features, [1, 63]);
            const labelName = sessionRef.current.outputNames[0];
            const out       = await sessionRef.current.run(
              { [inputNameRef.current]: tensor },
              [labelName] // only fetch label output, skip probability map
            );

            const raw   = out[labelName].data[0];
            const key   = typeof raw === "bigint"
              ? String(Number(raw))
              : String(Math.round(Number(raw)));
            const label = labelsRef.current[key] ?? "?";
            console.log(`[sign-captions] raw=${raw} key=${key} label=${label}`);

            // Vote smoothing
            smoothBufRef.current.push(label);
            if (smoothBufRef.current.length > SMOOTH_N) smoothBufRef.current.shift();

            const freq: Record<string, number> = {};
            smoothBufRef.current.forEach((l) => { freq[l] = (freq[l] || 0) + 1; });
            const [smoothed, votes] = Object.entries(freq).sort((a, b) => b[1] - a[1])[0];
            const conf = votes / smoothBufRef.current.length;

            if (smoothed === "Nothing") {
              emitPreview(null);
              return;
            }

            if (conf < CONFIDENCE_THRESHOLD) {
              emitPreview(`${smoothed} ?`);
              return;
            }

            // Hold detection
            if (smoothed === holdLabelRef.current) {
              holdCountRef.current++;
            } else {
              holdLabelRef.current = smoothed;
              holdCountRef.current = 1;
            }

            const pct = Math.min(
              100,
              Math.round((holdCountRef.current / HOLD_FRAMES_REQUIRED) * 100)
            );
            emitPreview(`${smoothed} ${pct}%`);

            if (cooldownRef.current > 0) { cooldownRef.current--; return; }

            if (holdCountRef.current >= HOLD_FRAMES_REQUIRED) {
              holdCountRef.current = 0;
              cooldownRef.current  = COOLDOWN_FRAMES;
              emitPreview(`${smoothed} 100%`);
              setTimeout(() => emitPreview(null), 400);

              if (smoothed === "Space" || smoothed === "space") {
                commitWord();
              } else {
                currentWordRef.current += smoothed;
                const inProgress = (
                  sentenceRef.current + " " + currentWordRef.current
                ).trim();
                broadcast(inProgress, false);
              }
            }
          } catch (err) {
            console.error("[sign-captions] inference error:", err);
          }
        });

        handsRef.current = hands;
        console.log("[sign-captions] Step 3 ✅ MediaPipe ready");
      }

      // Step 4: Start rAF loop — send UNMIRRORED canvas to MediaPipe
      console.log("[sign-captions] Step 4: starting rAF loop...");
      const processFrame = async () => {
        if (cancelled) return;
        try {
          if (videoEl.readyState >= 1 && handsRef.current) {
            // ── Unmirror the LiveKit video before sending to MediaPipe ────────
            // LiveKit mirrors local video for display — we flip it back here
            // so landmarks match the model's training data orientation
            offscreen.width  = videoEl.videoWidth  || 640;
            offscreen.height = videoEl.videoHeight || 480;
            offCtx.save();
            offCtx.scale(-1, 1); // flip horizontally
            offCtx.drawImage(videoEl, -offscreen.width, 0); // draw flipped
            offCtx.restore();

            // Send unmirrored canvas to MediaPipe
            await handsRef.current.send({ image: offscreen });
          }
        } catch {
          // skip frame — video temporarily unavailable
        }
        rafIdRef.current = requestAnimationFrame(processFrame);
      };
      rafIdRef.current = requestAnimationFrame(processFrame);
      console.log("[sign-captions] Step 4 ✅ rAF loop started");
    };

    init();

    return () => {
      cancelled = true;
      if (rafIdRef.current !== null) cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
      if (wordTimerRef.current)     clearTimeout(wordTimerRef.current);
      if (sentenceTimerRef.current) clearTimeout(sentenceTimerRef.current);
      currentWordRef.current     = "";
      sentenceRef.current        = "";
      smoothBufRef.current       = [];
      offscreenCanvasRef.current = null;
      console.log("[sign-captions] Cleaned up");
    };
  }, [enabled, videoEl]);
};