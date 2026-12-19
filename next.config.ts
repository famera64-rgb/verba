import type { NextConfig } from "next";
import { PHASE_PRODUCTION_SERVER } from "next/constants";
import { validateSessionConfig } from "./src/lib/session-policy";

export default function config(phase: string): NextConfig {
  if (phase === PHASE_PRODUCTION_SERVER) validateSessionConfig();
  return {
    serverExternalPackages: ["node:sqlite","ws"],
    async headers() {
      return [{
        source: "/avatars/thumbs/:file",
        headers: [{key:"Cache-Control",value:"public, max-age=31536000, immutable"}],
      }];
    },
  };
}
