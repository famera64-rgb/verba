import { LIVE_PERSONAS } from "./speaking-presets";
export const voices = ["Aiden", "Mione", "Jennifer", "Tina", "Zane", "Liora Mira", "Raymond"];
export const defaults = {
  enabled: false,
  avatar: false,
  space: "",
  idle: 60,
  minutes: 10,
  daily: 30,
  budget: 3,
  voices: Object.fromEntries(LIVE_PERSONAS.map(p => [p.id, p.voice])),
};
export const liveDay = (now = Date.now()) => new Date(now + 8 * 3600000).toISOString().slice(0, 10);
export function pauseMs(level?: string, pace?: string) {
  const natural = level === "A1" || level === "A2" ? 3000 : level === "C1" || level === "C2" ? 1500 : 2200;
  return pace === "fast" ? Math.round(natural * 0.65) : pace === "slow" ? natural + 1200 : natural;
}
export function idlePhase(seconds: number, limit: number) {
  if (seconds >= limit) return "pause";
  if (seconds >= limit - 15) return "countdown";
  if (seconds >= limit / 2) return "warning";
  if (seconds >= 15) return "camera";
  return "active";
}
type Detail = {
  audio_tokens?: number;
  text_tokens?: number;
  video_tokens?: number;
  image_tokens?: number;
};
export type Usage = {
  input_tokens?: number;
  output_tokens?: number;
  input_tokens_details?: Detail;
  output_tokens_details?: Detail;
  input_token_details?: Detail;
  output_token_details?: Detail;
};
export function estimate(u: Usage) {
  const a = u.input_tokens_details ?? u.input_token_details;
  const b = u.output_tokens_details ?? u.output_token_details;
  const tokens = (d?: Detail) =>
    (d?.text_tokens ?? 0) + (d?.audio_tokens ?? 0) + (d?.video_tokens ?? 0) + (d?.image_tokens ?? 0);
  const input = Math.max(tokens(a), u.input_tokens ?? 0);
  const output = Math.max(tokens(b), u.output_tokens ?? 0);
  const audioIn = a?.audio_tokens ?? input,
    audioOut = b?.audio_tokens ?? output;
  return Math.ceil(6 * audioIn + 1.5 * (input - audioIn) + 12 * audioOut + 4.5 * (output - audioOut));
}
export function estimateAsr(ms: number) {
  if (!Number.isFinite(ms) || ms <= 0) return 0;
  return Math.ceil((ms / 1000) * 220);
}
export function phrases(text: string) {
  const parts: string[] = [];
  for (const word of text.match(/[a-zA-Z0-9’'-]+[^\s\p{L}\d]*\s*|[^\s]\s*/gu) ?? []) {
    const last = parts.at(-1);
    if (!last || last.length + word.length > 52 || /[.!?。！？]\s*$/.test(last)) parts.push(word);
    else parts[parts.length - 1] += word;
  }
  return parts;
}
