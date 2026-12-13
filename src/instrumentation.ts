export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { validateSessionConfig } = await import("./lib/session-policy");
    validateSessionConfig();
    const { migrateLegacyAudio } = await import("./lib/recordings");
    migrateLegacyAudio();
  }
}
