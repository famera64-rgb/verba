// Shared by the TTS route and browser. Bump the release when replacing a recording.
export const learningAudio = {
  release: "pilot-1",
  schema: 2,
  voices: { "en-GB": "en-GB-LibbyNeural", "en-US": "en-US-AvaMultilingualNeural" },
} as const;

export function audioIdentity(accent: keyof typeof learningAudio.voices, voice?: string) {
  return voice || [learningAudio.schema, learningAudio.release, accent, learningAudio.voices[accent]].join(":");
}
