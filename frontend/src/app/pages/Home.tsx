// frontend/src/app/pages/Home.tsx
import { Link } from 'react-router';
import { motion } from 'motion/react';
import {
  BookOpen,
  Mic,
  Camera,
  Video,
  ArrowRight,
  Star,
  Users,
  TrendingUp,
  Sparkles,
  Bot,
  Zap,
  Hand,
  MessageCircle,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';

export function Home() {

  const features = [
    {
      icon: Bot,
      title: 'AI Chatbot',
      description: 'Ask our AI chatbot for any sign and get instant video demonstrations',
      path: '/dictionary',
      gradient: 'from-teal-600 to-emerald-400'
    },
    {
      icon: Camera,
      title: 'Sign to Text',
      description: 'Translate sign language to text using AI recognition',
      path: '/sign-to-text',
      gradient: 'from-emerald-600 to-teal-400'
    },
    {
      icon: Mic,
      title: 'Voice to Text',
      description: 'Convert speech to text',
      path: '/voice-to-text',
      gradient: 'from-orange-500 to-amber-400'
    },
    {
      icon: Video,
      title: 'Video Call Translation',
      description: 'Live video calls with real-time voice and sign translation',
      path: '/video-call',
      gradient: 'from-rose-500 to-orange-400',
    }
  ];

  const stats = [
    { icon: Users, label: 'Active Learners', value: '50K+', gradient: 'from-teal-600 to-emerald-400' },
    { icon: BookOpen, label: 'Sign Videos', value: '10K+', gradient: 'from-orange-500 to-amber-400' },
    { icon: TrendingUp, label: 'Accuracy Rate', value: '95%', gradient: 'from-emerald-600 to-teal-400' }
  ];

  const benefits = [
    { icon: CheckCircle2, text: 'AI-powered Sign to text conversion' },
    { icon: CheckCircle2, text: 'Interactive chatbot assistant' },
    { icon: CheckCircle2, text: 'AI-powered Voice to text conversion' },
    { icon: CheckCircle2, text: 'Real-time video translation' },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-12"
    >
      {/* ── Hero Section ─────────────────────────────────────────────────── */}
      <section className="relative flex items-center py-10 md:py-16 mt-0">
        {/* Ambient blobs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div
            className="absolute top-0 left-0 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl"
            animate={{ x: [0, 100, 0], y: [0, -50, 0], scale: [1, 1.2, 1] }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          />
          <motion.div
            className="absolute bottom-0 right-0 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl"
            animate={{ x: [0, -100, 0], y: [0, 50, 0], scale: [1, 1.3, 1] }}
            transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          />
          <motion.div
            className="absolute top-1/2 left-1/2 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl"
            animate={{ scale: [1, 1.5, 1], rotate: [0, 180, 360] }}
            transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          />
        </div>

        <div className="relative z-10 w-full grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-14 items-center">
          {/* ── Left: text ─────────────────────────────────── */}
          <motion.div variants={itemVariants} className="space-y-6">
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="inline-block"
            >
              <Badge className="bg-gradient-to-r from-teal-700 to-emerald-500 text-white border-0 text-xs sm:text-sm px-3 py-1">
                <Sparkles className="w-3 h-3 mr-2" />
                Welcome to the Future of Communication
              </Badge>
            </motion.div>

            <motion.h1
              className="text-4xl sm:text-5xl md:text-5xl font-bold leading-tight"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
              <span className="text-slate-900">Break Barriers With AI-Powered </span>
              <span className="bg-gradient-to-r from-orange-500 to-amber-400 bg-clip-text text-transparent">
                Sign Language
              </span>
            </motion.h1>

            <motion.p
              variants={itemVariants}
              className="text-base sm:text-lg text-slate-600 max-w-lg leading-relaxed"
            >
              Master sign language through real-time translation, AI conversations and video calls.
            </motion.p>

            <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-md">
              {benefits.map((benefit, index) => {
                const Icon = benefit.icon;
                return (
                  <motion.div
                    key={index}
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.5 + index * 0.1 }}
                    className="flex items-center gap-2 text-slate-700"
                  >
                    <Icon className="w-4 h-4 text-teal-700 flex-shrink-0" />
                    <span className="text-sm font-medium">{benefit.text}</span>
                  </motion.div>
                );
              })}
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="flex flex-wrap gap-3 pt-2"
            >
              <Link to="/dictionary">
                <motion.div whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.95 }}>
                  <Button className="bg-gradient-to-r from-teal-700 via-emerald-600 to-orange-500 hover:opacity-90 text-white shadow-lg shadow-teal-900/15 px-6 py-5">
                    <Zap className="mr-2 w-4 h-4" />
                    Start Learning Now
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </motion.div>
              </Link>
              <Link to="/video-call">
                <motion.div whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.95 }}>
                  <Button variant="outline" className="px-6 py-5 border-2 border-teal-900/20 hover:bg-teal-50">
                    <Video className="mr-2 w-4 h-4" />
                    Video Call
                  </Button>
                </motion.div>
              </Link>
            </motion.div>
          </motion.div>

          {/* ── Right: image ────────────────────────────────── */}
          <motion.div
            variants={itemVariants}
            className="hidden md:block"
          >
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="relative"
            >
              {/* glow halo */}
              <div className="absolute -inset-4 rounded-3xl bg-gradient-to-br from-teal-400/25 to-orange-400/20 blur-2xl" />
              <img
                src="/sign-language-hero.png"
                alt="Sign language communication"
                className="relative w-full h-[400px] object-cover rounded-2xl shadow-2xl shadow-teal-900/15"
              />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── Stats Section ─────────────────────────────────────────────────── */}
      <motion.section variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-3 gap-4 px-4 sm:px-0">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div key={index} whileHover={{ scale: 1.05, y: -10 }} transition={{ type: "spring", stiffness: 300 }}>
              <Card className="text-center shadow-2xl hover:shadow-3xl transition-all border-2 border-gray-100">
                <CardContent className="pt-6 pb-6 sm:pt-8 sm:pb-8">
                  <motion.div
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 3, repeat: Infinity, delay: index * 0.3 }}
                    className={`w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 rounded-2xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center`}
                  >
                    <Icon className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
                  </motion.div>
                  <div className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-teal-700 to-emerald-500 bg-clip-text text-transparent mb-2">
                    {stat.value}
                  </div>
                  <div className="text-xs sm:text-sm text-gray-600 font-medium">{stat.label}</div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </motion.section>

      {/* ── Features Grid ─────────────────────────────────────────────────── */}
      <motion.section variants={itemVariants} className="space-y-6 sm:space-y-8 px-4 sm:px-0">
        <div className="text-center space-y-2">
          <motion.div animate={{ rotate: [0, 360] }} transition={{ duration: 20, repeat: Infinity, ease: "linear" }} className="inline-block">
            <Sparkles className="w-8 h-8 sm:w-10 sm:h-10 text-teal-700 mx-auto mb-2" />
          </motion.div>
          <h2 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-teal-700 to-orange-500 bg-clip-text text-transparent px-4">
            Powerful AI Features
          </h2>
          <p className="text-sm sm:text-base text-gray-600 max-w-2xl mx-auto px-4">
            Everything you need to master sign language and communicate effortlessly
          </p>
        </div>

        <motion.div variants={containerVariants} className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            const cardContent = (
              <Card className="h-full hover:shadow-xl transition-all cursor-pointer group border-2 border-transparent hover:border-teal-300 bg-gradient-to-br from-white to-teal-50/30">
                <CardContent className="p-4 sm:p-5 space-y-3 sm:space-y-4">
                  <div className="flex items-center gap-3">
                    <motion.div
                      className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center shadow-lg flex-shrink-0`}
                      whileHover={{ rotate: 360 }}
                      transition={{ duration: 0.6 }}
                    >
                      <Icon className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
                    </motion.div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base sm:text-lg font-semibold">{feature.title}</h3>
                    </div>
                  </div>
                  <p className="text-gray-600 text-sm leading-relaxed">{feature.description}</p>
                  <div className="flex items-center text-teal-700 group-hover:translate-x-2 transition-transform font-medium text-sm">
                    <span>Explore feature</span>
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </div>
                </CardContent>
              </Card>
            );

            return (
              <motion.div
                key={index}
                variants={itemVariants}
                whileHover={{ scale: 1.03, y: -10 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <Link to={feature.path}>{cardContent}</Link>
              </motion.div>
            );
          })}
        </motion.div>
      </motion.section>

      {/* ── Image Showcase ────────────────────────────────────────────────── */}
      <motion.section
        variants={itemVariants}
        className="relative rounded-2xl overflow-hidden h-[250px] sm:h-[300px] md:h-[350px] shadow-xl mx-4 sm:mx-0"
      >
        <ImageWithFallback
          src="https://images.unsplash.com/photo-1752937327096-b78cd31658e0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzaWduJTIwbGFuZ3VhZ2UlMjBoYW5kcyUyMGNvbW11bmljYXRpb24lMjBkaXZlcnNpdHl8ZW58MXx8fHwxNzc1ODQ0MzQzfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
          alt="Sign language communication"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-teal-900/95 via-emerald-900/90 to-orange-900/85 flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-center text-white space-y-3 sm:space-y-4 px-4 max-w-3xl"
          >
            <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 2, repeat: Infinity }}>
              <Hand className="w-10 h-10 sm:w-14 sm:h-14 mx-auto mb-2" />
            </motion.div>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold">Breaking Communication Barriers</h2>
            <p className="text-sm sm:text-base md:text-lg opacity-90 leading-relaxed">
              Join a global community dedicated to making sign language accessible to everyone through the power of AI
            </p>
            <div className="flex gap-3 justify-center pt-2">
              <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                <Link to="/video-call">
                  <Button
                    className="bg-white text-teal-700 hover:bg-teal-50 px-4 sm:px-6 py-4 sm:py-5 text-sm sm:text-base"
                  >
                    <Video className="mr-2 w-4 h-4" />
                    <span className="hidden sm:inline">Start Video Call</span>
                    <span className="sm:hidden">Video Call</span>
                  </Button>
                </Link>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </motion.section>

      {/* ── Testimonials ──────────────────────────────────────────────────── */}
      <motion.section variants={itemVariants} className="space-y-6 px-4 sm:px-0">
        <div className="text-center space-y-1">
          <h2 className="text-2xl sm:text-3xl font-bold">Trusted by Thousands</h2>
          <p className="text-sm sm:text-base text-gray-600">See what our community is saying</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { name: 'Sarah Johnson', role: 'Sign Language Learner', image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150', text: 'SignVerse transformed my learning! The AI chatbot is incredibly helpful.', rating: 5 },
            { name: 'Michael Chen', role: 'Deaf Community Member', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', text: 'The video call feature is a game-changer for my daily communications.', rating: 5 },
            { name: 'Emma Williams', role: 'ASL Instructor', image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150', text: 'I recommend SignVerse to all my students. The accuracy is impressive!', rating: 5 }
          ].map((testimonial, index) => (
            <motion.div key={index} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 * index }} whileHover={{ scale: 1.05, y: -5 }}>
              <Card className="shadow-lg hover:shadow-xl transition-all">
                <CardContent className="pt-6 space-y-4">
                  <div className="flex gap-1">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <p className="text-gray-600 italic">"{testimonial.text}"</p>
                  <div className="flex items-center gap-3">
                    <ImageWithFallback src={testimonial.image} alt={testimonial.name} className="w-12 h-12 rounded-full object-cover" />
                    <div>
                      <p className="font-semibold">{testimonial.name}</p>
                      <p className="text-sm text-gray-500">{testimonial.role}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* ── CTA Section ───────────────────────────────────────────────────── */}
      <motion.section
        variants={itemVariants}
        whileHover={{ scale: 1.01 }}
        className="bg-gradient-to-r from-teal-700 via-emerald-600 to-orange-500 rounded-2xl p-6 sm:p-8 md:p-10 text-center text-white shadow-xl shadow-teal-900/20 relative overflow-hidden mx-4 sm:mx-0"
      >
        <div className="absolute inset-0 opacity-10">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute"
              style={{ top: `${Math.random() * 100}%`, left: `${Math.random() * 100}%` }}
              animate={{ y: [0, -30, 0], opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 3 + Math.random() * 2, repeat: Infinity, delay: Math.random() * 2 }}
            >
              <Hand className="w-8 h-8" />
            </motion.div>
          ))}
        </div>
        <div className="relative z-10 space-y-3 sm:space-y-4">
          <motion.div animate={{ rotate: [0, 360], scale: [1, 1.2, 1] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}>
            <Star className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-2" />
          </motion.div>
          <h2 className="text-2xl sm:text-3xl font-bold px-4">Ready to Start Your Journey?</h2>
          <p className="text-sm sm:text-base md:text-lg opacity-90 max-w-2xl mx-auto px-4">
            Join 50,000+ learners using AI to master sign language and connect with the world
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <Link to="/dictionary" className="w-full sm:w-auto">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button variant="outline" className="w-full sm:w-auto bg-white text-teal-700 hover:bg-teal-50 border-0 px-4 sm:px-6 py-4 sm:py-5 text-sm sm:text-base">
                  <MessageCircle className="mr-2 w-4 h-4" />
                  Talk to AI Assistant
                </Button>
              </motion.div>
            </Link>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="w-full sm:w-auto">
              <Link to="/video-call">
                <Button
                  variant="outline"
                  className="w-full sm:w-auto bg-white/10 backdrop-blur-sm border-2 border-white text-white hover:bg-white/20 px-4 sm:px-6 py-4 sm:py-5 text-sm sm:text-base"
                >
                  <Video className="mr-2 w-4 h-4" />
                  Try Video Call
                </Button>
              </Link>
            </motion.div>
          </div>
        </div>
      </motion.section>
    </motion.div>
  );
}