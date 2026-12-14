"use client";

import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { SpeakingPersona } from "@/lib/speaking-presets";

export interface SimliAvatarHandle {
  feed: (pcm:Int16Array)=>boolean;
  isConnected: () => boolean;
  speakText: (
    text: string,
    accent: "en-GB" | "en-US",
    voice?: string,
    onAudioReady?: (durationMs: number) => void
  ) => Promise<boolean>;
  stopAudio: () => void;
}

interface SimliAvatarStageProps {
  liveToken?:string;
  onFallback?:()=>void;
  persona: SpeakingPersona;
  cefrLevel: string;
  isSpeaking: boolean;
  onVideoReady?: () => void;
}

async function mp3ToPcm16k(arrayBuffer: ArrayBuffer): Promise<Uint8Array> {
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AudioCtx();
  try {
    const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
    const targetRate = 16000;
    const frameCount = Math.ceil(decoded.duration * targetRate);
    const offline = new OfflineAudioContext(1, frameCount, targetRate);
    const source = offline.createBufferSource();
    source.buffer = decoded;
    source.connect(offline.destination);
    source.start(0);
    const rendered = await offline.startRendering();
    const float32 = rendered.getChannelData(0);
    const int16 = new Int16Array(float32.length);
    for (let i = 0; i < float32.length; i++) {
      const s = Math.max(-1, Math.min(1, float32[i]));
      int16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
    return new Uint8Array(int16.buffer);
  } finally {
    void ctx.close();
  }
}

export const SimliAvatarStage = forwardRef<SimliAvatarHandle, SimliAvatarStageProps>(
  function SimliAvatarStage({ persona, cefrLevel, isSpeaking, onVideoReady,liveToken,onFallback }, ref) {
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const clientRef = useRef<{
      start: () => Promise<void>;
      stop?: () => Promise<void> | void;
      sendAudioData?: (data: Uint8Array) => void;
      ClearBuffer?: () => void;
      on?: (ev: string, cb: () => void) => void;
    } | null>(null);
    const streamAbortRef = useRef(0);
    const onVideoReadyRef = useRef(onVideoReady);
    onVideoReadyRef.current = onVideoReady;
    const firedReadyRef = useRef(false);

    const [status, setStatus] = useState<"connecting" | "ready" | "fallback">("connecting");
    const statusRef = useRef(status);
    statusRef.current = status;

    useEffect(()=>{if(status==="fallback")onFallback?.()},[status,onFallback])
    useImperativeHandle(ref, () => ({
      feed:(pcm)=>{
        const client=clientRef.current
        if(!client?.sendAudioData||statusRef.current!=="ready")return false
        const down=new Int16Array(Math.floor(pcm.length*2/3))
        for(let i=0;i<down.length;i++){
          const at=Math.floor(i*1.5)
          down[i]=(pcm[at]*2+pcm[at+(i%2===0?1:-1)])/3
        }
        try{client.sendAudioData(new Uint8Array(down.buffer));return true}catch{setStatus("fallback");return false}
      },
      isConnected: () => statusRef.current === "ready" && Boolean(clientRef.current),
      stopAudio: () => {
        streamAbortRef.current += 1;
        try {
          clientRef.current?.ClearBuffer?.();
        } catch {
          // ignore
        }
      },
      speakText: async (
        text: string,
        accent: "en-GB" | "en-US",
        voice?: string,
        onAudioReady?: (durationMs: number) => void
      ) => {
        if (statusRef.current !== "ready" || !clientRef.current?.sendAudioData) {
          return false;
        }
        const runId = ++streamAbortRef.current;
        try {
          const voiceParam = voice ? `&voice=${encodeURIComponent(voice)}` : "";
          const res = await fetch(
            `/api/tts?text=${encodeURIComponent(text)}&accent=${encodeURIComponent(accent)}${voiceParam}`
          );
          if (!res.ok || streamAbortRef.current !== runId) return false;
          const buf = await res.arrayBuffer();
          if (streamAbortRef.current !== runId) return false;
          const pcm16 = await mp3ToPcm16k(buf);
          if (streamAbortRef.current !== runId || !clientRef.current?.sendAudioData) return false;

          clientRef.current.ClearBuffer?.();
          const sendFn = clientRef.current.sendAudioData.bind(clientRef.current);

          const exactDurationMs = Math.max(800, Math.round((pcm16.length / 32000) * 1000));
          onAudioReady?.(exactDurationMs);

          // Paced streaming: 6000 bytes = 187.5ms of 16kHz 16-bit mono PCM
          // Pre-buffer 2 chunks immediately, then stream smoothly at 175ms intervals
          const chunkSize = 6000;
          let offset = 0;
          let sentChunks = 0;
          while (offset < pcm16.length) {
            if (streamAbortRef.current !== runId) return true;
            sendFn(pcm16.subarray(offset, offset + chunkSize));
            offset += chunkSize;
            sentChunks += 1;
            if (sentChunks >= 2 && offset < pcm16.length) {
              await new Promise((r) => setTimeout(r, 175));
            }
          }
          // Wait briefly for the last buffered chunks (~350ms) to finish playing on the remote avatar
          await new Promise((r) => setTimeout(r, 350));
          return true;
        } catch {
          return false;
        }
      },
    }));

    useEffect(() => {
      let cancelled = false;
      firedReadyRef.current = false;
      let client: typeof clientRef.current = null;
      setStatus("connecting");

      // 10s connection timeout guard so it never hangs on blue screen
      const timeoutId = setTimeout(() => {
        if (!cancelled && statusRef.current === "connecting") {
          setStatus("fallback");
        }
      }, 10000);

      async function initSimli() {
        try {
          const tokenRes = await apiFetch("/api/speaking/simli-token", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ faceId: persona.simliFaceId,token:liveToken }),
          });
          const tokenData = (await tokenRes.json()) as {
            session_token?: string;
            iceServers?: RTCIceServer[] | null;
          };
          if (!tokenRes.ok || !tokenData.session_token || cancelled) {
            if (!cancelled) setStatus("fallback");
            return;
          }

          const mod = await import("simli-client");
          const SimliClientCtor = (mod as unknown as {
            SimliClient?: new (...args: unknown[]) => NonNullable<typeof clientRef.current>;
          }).SimliClient;

          if (!SimliClientCtor || !videoRef.current || !audioRef.current || cancelled) {
            if (!cancelled) setStatus("fallback");
            return;
          }

          const simli = new SimliClientCtor(
            tokenData.session_token,
            videoRef.current,
            audioRef.current,
            tokenData.iceServers ?? null,
            3 // LogLevel.ERROR to keep console clean
          );
          client = simli;
          clientRef.current = simli;
          simli.on?.("disconnected", () => {
            if (!cancelled) setStatus("fallback");
          });
          await simli.start();
        } catch {
          if (!cancelled) setStatus("fallback");
        }
      }

      void initSimli();

      return () => {
        cancelled = true;
        clearTimeout(timeoutId);
        streamAbortRef.current += 1;
        clientRef.current = null;
        try {
          void client?.stop?.();
        } catch {
          // ignore cleanup errors
        }
      };
    }, [persona.simliFaceId,liveToken]);

    const handleVideoPlaying = () => {
      if (statusRef.current !== "ready") {
        setStatus("ready");
      }
      if (!firedReadyRef.current) {
        firedReadyRef.current = true;
        // Brief pause after first frame so greeting feels natural
        setTimeout(() => onVideoReadyRef.current?.(), 450);
      }
    };

    return (
      <div
        style={{
          flex: 1,
          borderRadius: 18,
          background: persona.avatarBg,
          position: "relative",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#fff",
          boxShadow: isSpeaking
            ? "0 0 0 3px rgba(47, 111, 94, 0.4)"
            : "none",
          transition: "box-shadow 0.25s ease",
        }}
      >
        {/* High-res Portrait Backdrop: stays visible until first real video frame renders */}
        <img
          src={persona.avatarUrl}
          alt={persona.name}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center 20%",
            filter: status === "connecting" ? "blur(2px) brightness(0.85)" : "none",
            transform: status === "connecting" ? "scale(1.03)" : "scale(1)",
            transition: "all 0.35s ease",
          }}
        />

        {/* Real-time Simli WebRTC Video (fades in ONLY when first frame is playing) */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          onPlaying={handleVideoPlaying}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: status === "ready" ? 1 : 0,
            transition: "opacity 0.4s ease",
          }}
        />
        <audio ref={audioRef} autoPlay />

        {/* Connecting Buffer Pill */}
        {status === "connecting" && (
          <div
            style={{
              position: "relative",
              zIndex: 5,
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "8px 16px",
              borderRadius: 999,
              background: "rgba(15, 23, 42, 0.58)",
              backdropFilter: "blur(10px)",
              border: "1px solid rgba(255,255,255,0.2)",
              fontSize: 12.5,
              fontWeight: 600,
              color: "#fff",
            }}
          >
            <Loader2 size={14} className="spin" />
            <span>正在接通 {persona.name} 视频...</span>
          </div>
        )}

        <div
          style={{
            position: "absolute",
            top: 10,
            left: 10,
            fontSize: 10.5,
            padding: "3px 9px",
            borderRadius: 999,
            background: "rgba(0,0,0,0.38)",
            backdropFilter: "blur(6px)",
            zIndex: 6,
          }}
        >
          {persona.name} · {cefrLevel} {status === "ready" ? "· 实时视频" : ""}
        </div>
      </div>
    );
  }
);
