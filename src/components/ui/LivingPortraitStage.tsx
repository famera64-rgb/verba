"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { SpeakingPersona } from "@/lib/speaking-presets";

export type LivingPortraitState = "idle" | "greeting" | "thinking" | "speaking" | "listening";

type VideoPhase = "idle" | "greeting" | "open" | "talkLoop" | "close";

export interface LivingPortraitStageProps {
  persona: SpeakingPersona;
  state: LivingPortraitState;
  /** Incrementing key to play the one-shot greeting video on new session entry */
  greetingKey?: number;
}

const STATE_LABELS: Record<LivingPortraitState, string> = {
  idle: "在线陪伴",
  greeting: "正在打招呼",
  thinking: "正在思考…",
  speaking: "正在说话",
  listening: "正在倾听…",
};

/**
 * Verba Living Portrait Stage — Frame-segmented transparent WebM state machine:
 * idle -> open (0.35s) -> talkLoop (Ping-Pong seamless loop) -> close (0.55s) -> idle.
 * Strictly single-layer visibility prevents any transparent double-vision ghosting.
 */
export function LivingPortraitStage({
  persona,
  state,
  greetingKey = 0,
}: LivingPortraitStageProps) {
  const idleRef = useRef<HTMLVideoElement | null>(null);
  const greetingRef = useRef<HTMLVideoElement | null>(null);
  const openRef = useRef<HTMLVideoElement | null>(null);
  const talkLoopRef = useRef<HTMLVideoElement | null>(null);
  const closeRef = useRef<HTMLVideoElement | null>(null);

  const [phase, setPhase] = useState<VideoPhase>("idle");
  const prevSpeakingRef = useRef(false);

  const hasVideos = Boolean(persona.videos?.idle);
  const hasSegmentedSpeaking = Boolean(
    persona.videos?.open && persona.videos?.talkLoop && persona.videos?.close
  );
  const isSpeaking = state === "speaking";
  const isThinking = state === "thinking";
  const isListening = state === "listening";

  // 1. One-shot greeting trigger on new session entry (capped cleanly at 2.6s)
  useEffect(() => {
    if (!persona.videos?.greeting || greetingKey <= 0) return;
    const v = greetingRef.current;
    if (!v) return;
    v.currentTime = 0;
    v.playbackRate = 1.15;
    setPhase("greeting");
    void v.play().catch(() => setPhase("idle"));

    const capTimer = setTimeout(() => {
      setPhase((cur) => (cur === "greeting" ? "idle" : cur));
      v.pause();
    }, 2600);
    return () => clearTimeout(capTimer);
  }, [greetingKey, persona.videos?.greeting]);

  // 2. Drive open -> talkLoop -> close state machine from isSpeaking
  useEffect(() => {
    if (!hasVideos) return;
    const wasSpeaking = prevSpeakingRef.current;
    prevSpeakingRef.current = isSpeaking;

    if (isSpeaking && !wasSpeaking) {
      // Transition into speaking: play open-mouth lead-in first (or talkLoop directly)
      if (hasSegmentedSpeaking && openRef.current) {
        const vOpen = openRef.current;
        vOpen.currentTime = 0;
        setPhase("open");
        void vOpen.play().catch(() => {
          setPhase("talkLoop");
          void talkLoopRef.current?.play().catch(() => {});
        });
      } else if (talkLoopRef.current) {
        setPhase("talkLoop");
        void talkLoopRef.current.play().catch(() => {});
      }
    } else if (!isSpeaking && wasSpeaking) {
      // Transition out of speaking: play natural close-mouth segment then return to idle
      openRef.current?.pause();
      talkLoopRef.current?.pause();
      if (hasSegmentedSpeaking && closeRef.current) {
        const vClose = closeRef.current;
        vClose.currentTime = 0;
        setPhase("close");
        void vClose.play().catch(() => setPhase("idle"));
      } else {
        setPhase("idle");
      }
    }
  }, [hasSegmentedSpeaking, hasVideos, isSpeaking]);

  const effectiveState: LivingPortraitState = phase === "greeting" ? "greeting" : state;

  const videoBaseStyle: React.CSSProperties = {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    objectFit: "contain",
    objectPosition: "center bottom",
    pointerEvents: "none",
  };

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        minHeight: 360,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-end",
        overflow: "hidden",
        background:
          "radial-gradient(85% 75% at 50% 42%, rgba(255, 255, 255, 0.96) 0%, #f3f5f6 100%)",
        userSelect: "none",
      }}
    >
      {/* Ambient Electric Vivid Green halo behind the character */}
      <motion.div
        aria-hidden="true"
        animate={
          isSpeaking
            ? {
                scale: [1, 1.12, 1.04, 1.15, 1],
                opacity: [0.32, 0.52, 0.36, 0.56, 0.32],
              }
            : isListening
              ? {
                  scale: [1, 1.08, 1],
                  opacity: [0.22, 0.38, 0.22],
                }
              : isThinking
                ? {
                    scale: [0.96, 1.04, 0.96],
                    opacity: [0.18, 0.3, 0.18],
                  }
                : {
                    scale: [1, 1.03, 1],
                    opacity: [0.1, 0.16, 0.1],
                  }
        }
        transition={{
          duration: isSpeaking ? 1.4 : isListening ? 1.8 : 3.8,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        style={{
          position: "absolute",
          top: "14%",
          width: 260,
          height: 260,
          borderRadius: 999,
          background: isListening
            ? "radial-gradient(circle, rgba(0, 224, 101, 0.42) 0%, rgba(0, 224, 101, 0) 70%)"
            : "radial-gradient(circle, rgba(0, 224, 101, 0.34) 0%, rgba(0, 224, 101, 0) 72%)",
          filter: "blur(24px)",
          pointerEvents: "none",
        }}
      />

      {/* Thinking subtle rotating ring */}
      {isThinking && (
        <motion.div
          aria-hidden="true"
          animate={{ rotate: 360 }}
          transition={{ duration: 3.2, repeat: Infinity, ease: "linear" }}
          style={{
            position: "absolute",
            top: "16%",
            width: 240,
            height: 240,
            borderRadius: 999,
            border: "1.5px solid transparent",
            borderTopColor: "rgba(0, 224, 101, 0.55)",
            borderRightColor: "rgba(0, 224, 101, 0.18)",
            pointerEvents: "none",
          }}
        />
      )}

      {/* Character visual layer */}
      <div
        style={{
          position: "relative",
          width: "100%",
          flex: 1,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          paddingTop: 20,
        }}
      >
        {hasVideos ? (
          <div
            style={{
              position: "relative",
              width: "100%",
              maxWidth: 320,
              height: "100%",
              minHeight: 300,
            }}
          >
            {/* Idle breathing video */}
            <video
              ref={idleRef}
              src={persona.videos!.idle}
              poster={persona.videos!.poster}
              autoPlay
              loop
              muted
              playsInline
              style={{
                ...videoBaseStyle,
                opacity: phase === "idle" ? 1 : 0,
              }}
            />

            {/* Segment 1: Open mouth transition (0.35s) -> hands off to talkLoop */}
            {persona.videos?.open && (
              <video
                ref={openRef}
                src={persona.videos.open}
                muted
                playsInline
                preload="auto"
                onEnded={() => {
                  if (prevSpeakingRef.current) {
                    setPhase("talkLoop");
                    if (talkLoopRef.current) {
                      talkLoopRef.current.currentTime = 0;
                      void talkLoopRef.current.play().catch(() => {});
                    }
                  } else {
                    setPhase("idle");
                  }
                }}
                style={{
                  ...videoBaseStyle,
                  opacity: phase === "open" ? 1 : 0,
                }}
              />
            )}

            {/* Segment 2: Seamless Ping-Pong talking loop */}
            {(persona.videos?.talkLoop || persona.videos?.speaking) && (
              <video
                ref={talkLoopRef}
                src={persona.videos.talkLoop ?? persona.videos.speaking}
                loop
                muted
                playsInline
                preload="auto"
                style={{
                  ...videoBaseStyle,
                  opacity: phase === "talkLoop" ? 1 : 0,
                }}
              />
            )}

            {/* Segment 3: Close mouth natural settle -> hands off to idle */}
            {persona.videos?.close && (
              <video
                ref={closeRef}
                src={persona.videos.close}
                muted
                playsInline
                preload="auto"
                onEnded={() => {
                  setPhase((cur) => (cur === "close" ? "idle" : cur));
                }}
                style={{
                  ...videoBaseStyle,
                  opacity: phase === "close" ? 1 : 0,
                }}
              />
            )}

            {/* One-shot greeting video */}
            {persona.videos?.greeting && (
              <video
                ref={greetingRef}
                src={persona.videos.greeting}
                muted
                playsInline
                preload="auto"
                onEnded={() => setPhase((cur) => (cur === "greeting" ? "idle" : cur))}
                style={{
                  ...videoBaseStyle,
                  opacity: phase === "greeting" ? 1 : 0,
                }}
              />
            )}
          </div>
        ) : (
          /* Graceful fallback for personas without videos */
          <motion.div
            animate={
              isSpeaking
                ? { scale: [1, 1.025, 1] }
                : { scale: [1, 1.012, 1] }
            }
            transition={{
              duration: isSpeaking ? 1.5 : 4.2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            style={{
              width: 210,
              height: 260,
              borderRadius: 24,
              overflow: "hidden",
              marginBottom: 68,
              border: "1px solid var(--border-subtle)",
              boxShadow: "var(--shadow-md)",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={persona.avatarUrl}
              alt={persona.name}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center 20%",
              }}
            />
          </motion.div>
        )}
      </div>

      {/* Bottom Frosted Glass Identity & Live Status Pill */}
      <div
        style={{
          position: "absolute",
          bottom: 16,
          left: "50%",
          transform: "translateX(-50%)",
          display: "inline-flex",
          alignItems: "center",
          gap: 10,
          padding: "7px 14px",
          borderRadius: 999,
          background: "rgba(255, 255, 255, 0.82)",
          backdropFilter: "blur(18px)",
          WebkitBackdropFilter: "blur(18px)",
          border: "1px solid rgba(16, 18, 20, 0.08)",
          boxShadow: "0 6px 20px -6px rgba(16, 18, 20, 0.1)",
          whiteSpace: "nowrap",
          zIndex: 4,
        }}
      >
        <span style={{ fontSize: 13, fontWeight: 750, color: "var(--ink-primary)" }}>
          {persona.name}
        </span>
        <span style={{ width: 1, height: 12, background: "var(--border-default)" }} />
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            fontSize: 12,
            fontWeight: 600,
            color:
              isSpeaking || isListening ? "var(--accent-text)" : "var(--ink-secondary)",
          }}
        >
          {isSpeaking || isListening ? (
            <span
              aria-hidden="true"
              style={{ display: "inline-flex", alignItems: "center", gap: 2.5, height: 12 }}
            >
              {[0, 1, 2, 3].map((i) => (
                <motion.span
                  key={i}
                  animate={{ height: [4, 11, 5, 10, 4] }}
                  transition={{
                    duration: 0.72,
                    repeat: Infinity,
                    delay: i * 0.12,
                    ease: "easeInOut",
                  }}
                  style={{
                    width: 2.5,
                    borderRadius: 999,
                    background: "var(--accent)",
                  }}
                />
              ))}
            </span>
          ) : (
            <span
              style={{
                width: 6.5,
                height: 6.5,
                borderRadius: 999,
                background: "var(--accent)",
                boxShadow: "0 0 6px rgba(0, 224, 101, 0.75)",
              }}
            />
          )}
          {STATE_LABELS[effectiveState]}
        </span>
      </div>
    </div>
  );
}
