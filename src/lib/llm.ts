import OpenAI from "openai";
import { effectiveModel, platformModels } from "./platform-models";
import { currentOwner, recordLLMUsage } from "./db";
import { QuotaError, reserveUsage, estimateLlmMicro, recordPlatformLlmUsage } from "./ai-usage";
import type { ProviderConfig, ProviderId, SentenceAnalysis, SpeakingFeedback } from "./types";

export class LLMConfigError extends Error {
  code: "NO_API_KEY" | "PROVIDER_ERROR";
  constructor(message: string, code: "NO_API_KEY" | "PROVIDER_ERROR" = "NO_API_KEY") {
    super(message);
    this.name = "LLMConfigError";
    this.code = code;
  }
}

export function getActiveProviderConfig(overrideId?: ProviderId): ProviderConfig {
  const settings = platformModels();
  return effectiveModel(settings.providers[overrideId ?? settings.activeProvider]);
}

export function hasConfiguredActiveProvider(): boolean {
  const cfg = getActiveProviderConfig();
  return Boolean(cfg.apiKey && cfg.apiKey.trim().length > 0);
}

export function createClientForProvider(cfg: ProviderConfig): OpenAI {
  if (!cfg.apiKey || !cfg.apiKey.trim()) {
    throw new LLMConfigError(`AI 服务尚未启用，请联系管理员。`, "NO_API_KEY");
  }
  return new OpenAI({
    apiKey: cfg.apiKey.trim(),
    baseURL: cfg.baseUrl.trim(),
    timeout: 45000,
    maxRetries: 0,
  });
}

export interface LLMMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export type LLMDiagnostics = {
  provider?: ProviderId;
  model?: string;
  finish?: string;
  chars?: number;
  tokens?: number;
  status?: number;
  fallback?: boolean;
  failure?: "timeout" | "connection" | "provider_error";
};

export async function callLLM(
  messages: LLMMessage[],
  options?: {
    temperature?: number;
    maxTokens?: number;
    jsonMode?: boolean;
    providerOverride?: ProviderConfig;
    requireComplete?: boolean;
    diagnostics?: LLMDiagnostics;
    onPartial?: (text: string) => void;
  },
): Promise<string> {
  const cfg = options?.providerOverride ?? getActiveProviderConfig();
  const diag = options?.diagnostics;
  if (diag) {
    diag.provider = cfg.id;
    diag.model = cfg.model;
  }
  const ownerId=currentOwner();
  const client=createClientForProvider(cfg);
  const inputEstimate=messages.reduce((n,m)=>n+4+Math.ceil(Buffer.byteLength(m.content)/3),0);
  const outputLimit=options?.maxTokens??1600;
  let hold: ReturnType<typeof reserveUsage>;
  try {
    hold=reserveUsage(ownerId,"llm",estimateLlmMicro(cfg.model,inputEstimate,outputLimit),inputEstimate+outputLimit);
  } catch(err) {
    if(err instanceof QuotaError)throw err;
    throw new LLMConfigError("额度服务暂不可用，请稍后重试","PROVIDER_ERROR");
  }
  let received=false, content="", usage:OpenAI.CompletionUsage|undefined;
  try {
    const params = {
      model: cfg.model,
      messages,
      temperature: options?.temperature ?? 0.65,
      max_tokens: options?.maxTokens ?? 1600,
      ...(options?.jsonMode ? { response_format: { type: "json_object" as const } } : {}),
    };

    if (options?.onPartial) {
      const stream = await client.chat.completions.create(
        { ...params, stream: true, stream_options: { include_usage: true } },
        { signal: AbortSignal.timeout(45000) },
      );
      let complete = false;
      for await (const chunk of stream) {
        if (diag && chunk.choices[0]?.finish_reason) diag.finish = chunk.choices[0].finish_reason;
        if (chunk.choices[0]?.finish_reason === "stop") complete = true;
        if (chunk.usage) usage = chunk.usage;
        const piece = chunk.choices[0]?.delta.content;
        if (piece) {
          received = true;
          content += piece;
          if (diag) diag.chars = content.length;
          options.onPartial(content);
        }
      }
      if (options.requireComplete && !complete)
        throw new LLMConfigError("回答中断，请重试", "PROVIDER_ERROR");
    } else {
      const completion = await client.chat.completions.create(params);
      if (diag) diag.finish = completion.choices[0]?.finish_reason;
      content = completion.choices[0]?.message?.content ?? "";
      usage = completion.usage;
    }
    if (diag) {
      diag.chars = content.length;
      diag.tokens = usage?.total_tokens;
    }
    if (!content && !diag) {
      throw new LLMConfigError("模型返回为空，请重试。", "PROVIDER_ERROR");
    }

    return content.trim();
  } catch (err: unknown) {
    if (diag && err instanceof OpenAI.APIError) {
      diag.status = err.status;
      diag.failure = err instanceof OpenAI.APIConnectionTimeoutError ? "timeout"
        : err instanceof OpenAI.APIConnectionError ? "connection" : "provider_error";
    }
    if (err instanceof LLMConfigError) throw err;
    const msg = err instanceof Error ? err.message : "调用大模型接口失败，请检查配置。";
    // Retry once without response_format if the provider rejects json_object
    if (
      !received &&
      options?.jsonMode &&
      (msg.toLowerCase().includes("response_format") ||
        (options.onPartial &&
          err instanceof OpenAI.APIError &&
          [400, 422].includes(err.status ?? 0) &&
          /stream/i.test(msg)))
    ) {
      const retry = await client.chat.completions
        .create({
          model: cfg.model,
          messages,
          temperature: options?.temperature ?? 0.65,
          max_tokens: options?.maxTokens ?? 1600,
        })
        .catch(() => {
          throw new LLMConfigError("AI 服务暂时不可用", "PROVIDER_ERROR");
        });
      usage=retry.usage;
      const value = content = retry.choices[0]?.message?.content ?? "";
      if (diag) {
        diag.fallback = true;
        diag.finish = retry.choices[0]?.finish_reason;
        diag.chars = value.length;
        diag.tokens = retry.usage?.total_tokens;
      }
      return value.trim();
    }
    throw new LLMConfigError("AI 服务暂时不可用，请稍后重试。", "PROVIDER_ERROR");
  } finally {
    const estimated=!usage && !!content;
    const promptTokens=usage?.prompt_tokens??inputEstimate;
    const completionTokens=usage?.completion_tokens??Math.ceil(Buffer.byteLength(content)/3);
    const cachedTokens=Number((usage as {prompt_cache_hit_tokens?:number})?.prompt_cache_hit_tokens??usage?.prompt_tokens_details?.cached_tokens??0);
    const units={provider:cfg.id,model:cfg.model,promptTokens,completionTokens,cachedTokens};
    try {
      hold.settle(usage||estimated?()=>recordPlatformLlmUsage(ownerId,{...units,estimated}):undefined);
      if(usage||estimated)recordLLMUsage({...units,totalTokens:usage?.total_tokens??promptTokens+completionTokens});
    }catch{console.error("[ai.usage] settlement failed");}
  }
}

export function extractJSON<T>(raw: string): T {
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start !== -1 && end !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1)) as T;
    }
    throw new Error("无法解析模型返回的结构化内容，请重试。");
  }
}

/* ---------- Graceful local Demo Fallbacks (only when user explicitly clicks Demo Preview) ---------- */

export function buildDemoArticle(targetWords: string[], topic: string, band: string) {
  const words =
    targetWords.length > 0 ? targetWords : ["mitigate", "sustainable", "ubiquitous", "foster"];
  const w = (i: number, fallback: string) => words[i] ?? fallback;

  return {
    title: `Rethinking ${topic || "Modern Society"}: A ${band} Perspective`,
    content: `In an era where digital platforms have become ${w(0, "ubiquitous")}, educators and policymakers face an urgent question: how can institutions ${w(1, "foster")} deep, independent judgment while keeping pace with rapid change? Many analysts point out that simply adopting new tools does not automatically create ${w(2, "sustainable")} progress unless underlying habits also evolve.

To ${w(3, "mitigate")} the unintended drawbacks of information overload, forward-looking organizations are redesigning their workflows around clarity and deliberate practice. Rather than rewarding constant speed, they encourage teams to ${w(4, "streamline")} routine tasks so that more energy can be devoted to nuanced reflection. When individuals learn to balance innovation with a ${w(5, "pragmatic")} mindset, technology shifts from a source of distraction into a reliable engine for long-term growth.`,
  };
}

export function buildDemoSentenceAnalysis(sentence: string): SentenceAnalysis {
  const words = sentence.split(/\s+/).filter(Boolean);
  const subjectGuess = words.slice(0, Math.min(4, words.length)).join(" ");
  let splitIdx = -1;
  if (sentence.length > 72) {
    const commaIdx = sentence.indexOf(",");
    if (commaIdx > 18 && commaIdx < sentence.length - 18) {
      splitIdx = commaIdx + 1;
    } else {
      const spaceIdx = sentence.lastIndexOf(" ", 68);
      if (spaceIdx > 20) splitIdx = spaceIdx;
    }
  }
  const firstSegment = splitIdx > 0 ? sentence.slice(0, splitIdx).trim() : sentence;
  const secondSegment = splitIdx > 0 ? sentence.slice(splitIdx).trim() : "";

  return {
    translation:
      "（演示模式解析）这句话通过清晰的逻辑衔接与复合结构，准确表达了核心因果或转折关系。AI 服务启用后可获取针对本句的精准逐词翻译与深度语法拆解。",
    skeleton: {
      subject: subjectGuess || "主语短语",
      verb: "核心谓语动词",
      objectOrComplement: "核心宾语 / 表语成分",
      summary:
        "主句采用「主语 + 谓语 + 宾语/补语」主干，外层嵌套状语或定语修饰来提升信息密度（IELTS Band 7+ 典型长难句特征）。",
    },
    clauses: [
      {
        segment: firstSegment,
        role: "主干 / 引导成分",
        explanation: "确立句子核心话题与时间/条件背景，使论证开篇更具学术严谨性。",
      },
      ...(secondSegment
        ? [
            {
              segment: secondSegment,
              role: "核心扩展与修饰成分",
              explanation: "进一步补充结果、对比或目的，避免连续使用零散简单句。",
            },
          ]
        : []),
    ],
    grammarPoints: [
      {
        title: "复合从句信息整合（Complex Sentence Cohesion）",
        level: "Band 7.5",
        explanation:
          "将背景条件与主要结论合并在同一句中，既减少冗余主语，又能展示 Grammatical Range and Accuracy。",
        ieltsTip: "雅思写作与口语 Part 3 中，可以用 While / Rather than / When 引导从句来自然升级句式。",
      },
      {
        title: "高阶词伙搭配（Lexical Collocation）",
        level: "Band 7.0",
        explanation: "使用精确的动词与形容词搭配替代泛用词（如 good / bad / make），显著提升地道度。",
        ieltsTip: "建议把本句收藏到「难句本」，并在今日口语练习中尝试套用相同结构。",
      },
    ],
    keyPhrases: [
      {
        phrase: words.slice(0, 3).join(" "),
        meaning: "句首衔接短语（配置真实 API 后将自动提取精准学术词伙）",
      },
    ],
  };
}

export function buildDemoSpeakingTurn(
  userText: string,
  targetWords: string[],
): { reply: string; replyZh: string; feedback: SpeakingFeedback } {
  const lower = userText.toLowerCase();
  const usedTargetWords = targetWords.filter((w) =>
    new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i").test(lower),
  );
  const nextWord = targetWords.find((w) => !usedTargetWords.includes(w)) ?? "sustainable";
  const cleanedUser = userText.trim().replace(/[.!?]+$/, "");
  const normalizedClause = /^I\b/.test(cleanedUser)
    ? cleanedUser
    : `${cleanedUser.charAt(0).toLowerCase()}${cleanedUser.slice(1)}`;

  return {
    reply: `That's a really thoughtful point! I especially like how you framed that perspective. To push this a bit further like in IELTS Part 3, do you think governments or individuals play a bigger role here? Try weaving "${nextWord}" into your next answer!`,
    replyZh: `这个观点很有深度！为了更贴近雅思 Part 3 的追问，你觉得在这个问题上政府还是个人起更大作用？下一句可以试着用上 "${nextWord}"！`,
    feedback: {
      hasError: false,
      corrected: userText.trim(),
      grammarNotes: [
        {
          original: userText.slice(0, 42),
          fix: "（演示模式）AI 服务启用后将实时逐句定位时态、冠词与介词错误",
          reason: "当前 AI 服务未启用，已展示演示版双轨纠错卡片结构。",
        },
      ],
      bandUpgrade: {
        expression: `From a pragmatic standpoint, ${normalizedClause} — an approach that delivers lasting, measurable impact.`,
        reason:
          "句首加入 stance marker（如 From a pragmatic standpoint）并用同位语从句收尾，可把口语流畅度与语法多样性拉到 Band 7.5。",
        estimatedBand: "Band 7.5",
      },
      usedTargetWords,
      encouragement:
        usedTargetWords.length > 0
          ? `太棒了！本轮成功激活了今日词汇：${usedTargetWords.join(", ")}。`
          : `表达很自然！下一轮试着自然带入一个今日词汇（比如 ${nextWord}）。`,
    },
  };
}
