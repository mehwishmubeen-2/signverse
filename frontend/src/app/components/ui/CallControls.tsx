// src/components/video/CallControls.tsx

interface Props {
  micEnabled: boolean;
  cameraEnabled: boolean;
  signMode: boolean;
  speechMode: boolean;
  onToggleMic: () => void;
  onToggleCamera: () => void;
  onToggleSign: () => void;
  onToggleSpeech: () => void;
  onLeave: () => void;
}

export default function CallControls({
  micEnabled,
  cameraEnabled,
  signMode,
  speechMode,
  onToggleMic,
  onToggleCamera,
  onToggleSign,
  onToggleSpeech,
  onLeave,
}: Props) {
  return (
    <div style={styles.bar}>
      {/* ── Left side: caption toggles ── */}
      <div style={styles.section}>
        <ControlButton
          onClick={onToggleSign}
          active={signMode}
          activeColor="#0d9488"
          title={signMode ? "Turn off sign captions" : "Turn on sign captions"}
          label="Sign"
          icon="✦"
        />
        <ControlButton
          onClick={onToggleSpeech}
          active={speechMode}
          activeColor="#f97316"
          title={speechMode ? "Turn off speech captions" : "Turn on speech captions"}
          label="Speech"
          icon="🎤"
        />
      </div>

      {/* ── Centre: core call controls ── */}
      <div style={styles.section}>
        <IconButton
          onClick={onToggleMic}
          active={!micEnabled}
          dangerWhenActive
          title={micEnabled ? "Mute mic" : "Unmute mic"}
          icon={micEnabled ? "🎙️" : "🔇"}
        />
        <IconButton
          onClick={onToggleCamera}
          active={!cameraEnabled}
          dangerWhenActive
          title={cameraEnabled ? "Turn off camera" : "Turn on camera"}
          icon={cameraEnabled ? "📷" : "🚫"}
        />
        <button
          onClick={onLeave}
          title="Leave call"
          style={{ ...styles.iconBtn, background: "#E24B4A", border: "none" }}
        >
          📵
        </button>
      </div>

      {/* ── Right side: placeholder for future (screen share etc.) ── */}
      <div style={styles.section} />
    </div>
  );
}

function IconButton({
  onClick,
  active,
  dangerWhenActive,
  title,
  icon,
}: {
  onClick: () => void;
  active: boolean;
  dangerWhenActive?: boolean;
  title: string;
  icon: string;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      style={{
        ...styles.iconBtn,
        background: active && dangerWhenActive ? "#7A1F1F" : "#1a3a35",
      }}
    >
      {icon}
    </button>
  );
}

function ControlButton({
  onClick,
  active,
  activeColor,
  title,
  label,
  icon,
}: {
  onClick: () => void;
  active: boolean;
  activeColor: string;
  title: string;
  label: string;
  icon: string;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      style={{
        ...styles.textBtn,
        background: active ? activeColor + "33" : "#1a3a35",
        border: active ? `1px solid ${activeColor}` : "1px solid #2a4a45",
        color: active ? "#fff" : "#aaa",
      }}
    >
      <span>{icon}</span>
      <span style={{ fontSize: 11 }}>{label}</span>
    </button>
  );
}

const styles = {
  bar: {
    display: "flex" as const,
    alignItems: "center" as const,
    justifyContent: "space-between" as const,
    padding: "10px 24px",
    background: "#0d2420",
    borderTop: "1px solid #1a3a35",
    height: 70,
  },
  section: {
    display: "flex" as const,
    gap: 10,
    alignItems: "center" as const,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: "50%",
    border: "none",
    cursor: "pointer",
    fontSize: 18,
    display: "flex" as const,
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
  textBtn: {
    display: "flex" as const,
    flexDirection: "column" as const,
    alignItems: "center" as const,
    justifyContent: "center" as const,
    gap: 2,
    padding: "6px 12px",
    borderRadius: 8,
    cursor: "pointer",
    fontSize: 14,
    minWidth: 56,
    height: 44,
  },
};