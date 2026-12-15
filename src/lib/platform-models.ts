import { DEFAULT_PROVIDERS, getAuthDb, maskApiKey } from "./db";
import type { ModelCatalogEntry, ProviderConfig, ProviderId } from "./types";

export const MODEL_CATALOG: ModelCatalogEntry[] = [
  {
    id: "deepseek",
    name: "DeepSeek",
    baseUrl: "https://api.deepseek.com",
    model: "deepseek-chat",
    availableModels: ["deepseek-chat", "deepseek-reasoner"],
    hint: "推荐日常使用，性价比极高，语法解析、翻译与口语回复都很稳健",
  },
  {
    id: "openai",
    name: "OpenAI",
    baseUrl: "https://api.openai.com/v1",
    model: "gpt-4o-mini",
    availableModels: ["gpt-4o-mini", "gpt-4o", "gpt-4.1-mini", "gpt-4.1"],
    hint: "GPT-4o / 4.1 系列，口语地道度与结构化输出表现优秀",
  },
  {
    id: "gemini",
    name: "Google Gemini",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
    model: "gemini-2.5-flash",
    availableModels: ["gemini-2.5-flash", "gemini-2.5-pro"],
    hint: "响应迅速、长文本能力强，通过 OpenAI 兼容接口接入",
  },
  {
    id: "claude",
    name: "Anthropic Claude",
    baseUrl: "https://api.anthropic.com/v1",
    model: "claude-3-5-sonnet-latest",
    availableModels: ["claude-3-5-sonnet-latest", "claude-3-5-haiku-latest"],
    hint: "英语地道润色与深度讲解能力突出，支持官方或兼容中转地址",
  },
  {
    id: "qwen",
    name: "通义千问 Qwen",
    baseUrl: "https://dashscope.aliyuncs.com/compatible-mode/v1",
    model: "qwen-plus",
    availableModels: ["qwen-plus", "qwen-turbo", "qwen-max"],
    hint: "阿里云百炼国内直连稳定，中英双语翻译与速度表现均衡",
  },
  {
    id: "kimi",
    name: "Kimi (Moonshot)",
    baseUrl: "https://api.moonshot.cn/v1",
    model: "moonshot-v1-32k",
    availableModels: ["moonshot-v1-8k", "moonshot-v1-32k", "moonshot-v1-128k"],
    hint: "长上下文强，适合长篇外刊文章精读与多轮追问",
  },
  {
    id: "glm",
    name: "智谱 GLM",
    baseUrl: "https://open.bigmodel.cn/api/paas/v4",
    model: "glm-4-plus",
    availableModels: ["glm-4-plus", "glm-4-air", "glm-4-flash"],
    hint: "国内直连稳定，支持高并发与多档位成本选择",
  },
  {
    id: "siliconflow",
    name: "硅基流动 SiliconFlow",
    baseUrl: "https://api.siliconflow.cn/v1",
    model: "deepseek-ai/DeepSeek-V3",
    availableModels: ["deepseek-ai/DeepSeek-V3", "Qwen/Qwen2.5-72B-Instruct"],
    hint: "国内聚合平台，可一站式切换开源与商用模型",
  },
  {
    id: "openrouter",
    name: "OpenRouter",
    baseUrl: "https://openrouter.ai/api/v1",
    model: "openai/gpt-4o-mini",
    availableModels: [
      "openai/gpt-4o-mini",
      "anthropic/claude-3.5-sonnet",
      "google/gemini-2.5-flash",
    ],
    hint: "国际模型统一网关，一把密钥调用全球主流模型",
  },
  {
    id: "custom",
    name: "自定义 OpenAI 兼容",
    baseUrl: "https://api.openai.com/v1",
    model: "gpt-4o-mini",
    availableModels: ["gpt-4o-mini"],
    hint: "兼容任意 OpenAI 格式中转站、OneAPI 或私有部署模型",
  },
];

const CATALOG_MAP = new Map<ProviderId, ModelCatalogEntry>(MODEL_CATALOG.map((c) => [c.id, c]));

type PlatformModels = {
  activeProvider: ProviderId;
  providers: Record<string, ProviderConfig>;
  visibleProviders?: ProviderId[];
};
type Input = { providerId?: ProviderId; model?: string; baseUrl?: string; apiKey?: string };
const slot = "platform_models_v1";

function catalogConfig(id: ProviderId): ProviderConfig {
  const entry = CATALOG_MAP.get(id);
  if (entry) {
    return {
      id: entry.id,
      name: entry.name,
      baseUrl: entry.baseUrl,
      model: entry.model,
      availableModels: [...entry.availableModels],
      apiKey: "",
    };
  }
  return structuredClone(DEFAULT_PROVIDERS.deepseek);
}

function normalizeVisible(data: PlatformModels): ProviderId[] {
  const base = Array.isArray(data.visibleProviders) && data.visibleProviders.length
    ? data.visibleProviders
    : (["deepseek"] as ProviderId[]);
  const set = new Set<ProviderId>(["deepseek", data.activeProvider]);
  for (const id of base) {
    if (CATALOG_MAP.has(id)) set.add(id);
  }
  for (const [id, cfg] of Object.entries(data.providers)) {
    if (CATALOG_MAP.has(id as ProviderId) && effectiveModel(cfg).apiKey) {
      set.add(id as ProviderId);
    }
  }
  return [...set];
}

export function platformModels(): PlatformModels {
  const stored = getAuthDb().prepare("SELECT value FROM settings WHERE key=?").get(slot);
  if (stored) {
    const data = JSON.parse(String(stored.value)) as PlatformModels;
    const providers: Record<string, ProviderConfig> = { ...data.providers };
    if (!providers.deepseek) providers.deepseek = catalogConfig("deepseek");
    const activeProvider = providers[data.activeProvider] ? data.activeProvider : "deepseek";
    return {
      ...data,
      activeProvider,
      providers,
      visibleProviders: normalizeVisible({ ...data, activeProvider, providers }),
    };
  }
  const providers: Record<string, ProviderConfig> = structuredClone(DEFAULT_PROVIDERS);
  const id = process.env.VERBA_DEFAULT_PROVIDER?.trim() || "deepseek";
  const activeProvider: ProviderId = CATALOG_MAP.has(id as ProviderId) ? (id as ProviderId) : "deepseek";
  if (!providers[activeProvider]) providers[activeProvider] = catalogConfig(activeProvider);
  const cfg = providers[activeProvider];
  cfg.model = process.env.VERBA_DEFAULT_MODEL?.trim() || cfg.model;
  cfg.baseUrl = process.env.VERBA_DEFAULT_BASE_URL?.trim() || cfg.baseUrl;
  // Environment credentials stay outside SQLite.
  return {
    providers,
    activeProvider,
    visibleProviders: normalizeVisible({ providers, activeProvider }),
  };
}

export function effectiveModel(cfg: ProviderConfig): ProviderConfig {
  if (cfg.apiKey) return cfg;
  const id = process.env.VERBA_DEFAULT_PROVIDER?.trim() || "deepseek";
  const normalizeUrl = (u: string) => u.trim().replace(/\/+$/, "").replace(/\/v1$/i, "");
  const fallbackBase = DEFAULT_PROVIDERS[cfg.id]?.baseUrl || CATALOG_MAP.get(cfg.id)?.baseUrl || "";
  const expectedBase = process.env.VERBA_DEFAULT_BASE_URL?.trim() || fallbackBase;
  if (cfg.id === id && normalizeUrl(cfg.baseUrl) === normalizeUrl(expectedBase)) {
    return { ...cfg, apiKey: process.env.VERBA_DEFAULT_API_KEY?.trim() || "" };
  }
  return cfg;
}

export function publicModels() {
  const data = platformModels();
  const visibleProviders = normalizeVisible(data);
  for (const id of visibleProviders) {
    if (!data.providers[id]) data.providers[id] = catalogConfig(id);
  }
  for (const provider of Object.values(data.providers)) {
    const key = effectiveModel(provider).apiKey;
    provider.maskedKey = maskApiKey(key);
    provider.hasKey = !!key;
    delete provider.apiKey;
  }
  return {
    ...data,
    visibleProviders,
    catalog: MODEL_CATALOG,
  };
}

export function addPlatformProvider(providerId: ProviderId) {
  if (!CATALOG_MAP.has(providerId)) throw Error("不支持的模型服务");
  const data = platformModels();
  if (!data.providers[providerId]) {
    data.providers[providerId] = catalogConfig(providerId);
  }
  const visible = new Set<ProviderId>(normalizeVisible(data));
  visible.add(providerId);
  data.visibleProviders = [...visible];
  getAuthDb()
    .prepare("INSERT OR REPLACE INTO settings(key,value) VALUES(?,?)")
    .run(slot, JSON.stringify(data));
  return publicModels();
}

export function removePlatformProvider(providerId: ProviderId) {
  if (providerId === "deepseek") throw Error("DeepSeek 为默认保留项");
  const data = platformModels();
  if (data.activeProvider === providerId) throw Error("请先切换启用其他模型，再移除当前项");
  if (data.providers[providerId]) {
    data.providers[providerId] = { ...data.providers[providerId], apiKey: "" };
  }
  data.visibleProviders = normalizeVisible(data).filter((id) => id !== providerId);
  getAuthDb()
    .prepare("INSERT OR REPLACE INTO settings(key,value) VALUES(?,?)")
    .run(slot, JSON.stringify(data));
  return publicModels();
}

export function modelDraft(body: Input, save = false) {
  const data = platformModels();
  const id = body.providerId;
  if (!id || !CATALOG_MAP.has(id)) throw Error();
  const existing = data.providers[id] ?? catalogConfig(id);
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
    const visible = new Set<ProviderId>(normalizeVisible(data));
    visible.add(id);
    data.visibleProviders = [...visible];
    getAuthDb()
      .prepare("INSERT OR REPLACE INTO settings(key,value) VALUES(?,?)")
      .run(slot, JSON.stringify(data));
  }
  return effective;
}
