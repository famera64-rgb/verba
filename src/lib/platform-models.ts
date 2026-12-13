import { DEFAULT_PROVIDERS, getAuthDb, maskApiKey } from "./db";
import type { ProviderConfig, ProviderId } from "./types";

type PlatformModels = { activeProvider: ProviderId; providers: Record<ProviderId, ProviderConfig> };
type Input = { providerId?: ProviderId; model?: string; baseUrl?: string; apiKey?: string };
const slot = "platform_models_v1";
export function platformModels(): PlatformModels {
  const stored = getAuthDb().prepare("SELECT value FROM settings WHERE key=?").get(slot);
  if (stored) return JSON.parse(String(stored.value));
  const providers = structuredClone(DEFAULT_PROVIDERS);
  const id = process.env.VERBA_DEFAULT_PROVIDER?.trim() || "deepseek";
  const activeProvider = Object.hasOwn(providers, id) ? (id as ProviderId) : "deepseek";
  const cfg = providers[activeProvider];
  cfg.model = process.env.VERBA_DEFAULT_MODEL?.trim() || cfg.model;
  cfg.baseUrl = process.env.VERBA_DEFAULT_BASE_URL?.trim() || cfg.baseUrl;
  // Environment credentials stay outside SQLite.
  return { providers, activeProvider };
}
export function effectiveModel(cfg: ProviderConfig): ProviderConfig {
  if (cfg.apiKey) return cfg;
  const id = process.env.VERBA_DEFAULT_PROVIDER?.trim() || "deepseek";
  if (
    cfg.id === id &&
    cfg.baseUrl === (process.env.VERBA_DEFAULT_BASE_URL?.trim() || DEFAULT_PROVIDERS[cfg.id].baseUrl)
  ) {
    return { ...cfg, apiKey: process.env.VERBA_DEFAULT_API_KEY?.trim() || "" };
  }
  return cfg;
}
export function publicModels() {
  const data = platformModels();
  for (const provider of Object.values(data.providers)) {
    const key = effectiveModel(provider).apiKey;
    provider.maskedKey = maskApiKey(key);
    provider.hasKey = !!key;
    delete provider.apiKey;
  }
  return data;
}
export function modelDraft(body: Input, save = false) {
  const data = platformModels();
  const id = body.providerId;
  if (!id || !Object.hasOwn(data.providers, id)) throw Error();
  const existing = data.providers[id];
  const endpoint = body.baseUrl?.trim() || existing.baseUrl;
  const url = new URL(endpoint);
  const model = body.model?.trim() || existing.model;
  const unchanged = endpoint === existing.baseUrl;
  if (
    (url.protocol !== "https:" && !unchanged) ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    model.length > 160
  )
    throw Error();
  const apiKey = body.apiKey?.trim() || (unchanged ? existing.apiKey : "");
  if (apiKey?.includes("••••")) throw Error();
  const next = { ...existing, model, baseUrl: endpoint, apiKey };
  const effective = effectiveModel(next);
  if (!effective.apiKey) throw Error();
  if (save) {
    data.providers[id] = next;
    data.activeProvider = id;
    getAuthDb()
      .prepare("INSERT OR REPLACE INTO settings(key,value) VALUES(?,?)")
      .run(slot, JSON.stringify(data));
  }
  return effective;
}
