export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { validateSessionConfig } = await import("./lib/session-policy");
    validateSessionConfig();
    const { migrateLegacyAudio } = await import("./lib/recordings");
    migrateLegacyAudio();
    const { trimSpeechCache, recoverTemporaryStorage } = await import("./lib/storage-maintenance");
    await recoverTemporaryStorage();
    void trimSpeechCache();
    if(process.env.VERBA_PREPARE_SPEECH==="true"){
      const {prepareSpeech}=await import("./lib/speech-catalog");
      prepareSpeech();
    }
  }
}
