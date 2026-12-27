import { loadEnvConfig } from "@next/env";

// Crew scripts run outside Next.js, so load the root .env.local in that context.
loadEnvConfig(process.cwd());

export const FREE_MODEL_IDS = {
  gemini: "gemini-3.1-flash-lite",
  openrouter: "nvidia/nemotron-3-ultra-550b-a55b:free",
  groq: "openai/gpt-oss-20b",
} as const;

export type CrewModelProvider = keyof typeof FREE_MODEL_IDS;

export interface FreeCrewModel {
  invoke(prompt: string): Promise<string>;
}

const providerConfig: Record<CrewModelProvider, { apiKeyEnv: string }> = {
  gemini: {
    apiKeyEnv: "GEMINI_API_KEY",
  },
  openrouter: {
    apiKeyEnv: "OPENROUTER_API_KEY",
  },
  groq: {
    apiKeyEnv: "GROQ_API_KEY",
  },
};

/** Create a direct API client pinned to one free-tier model with no fallback. */
export function createFreeCrewModel(provider: CrewModelProvider) {
  const config = providerConfig[provider];
  const apiKey = process.env[config.apiKeyEnv];

  if (!apiKey) {
    throw new Error(
      `${config.apiKeyEnv} is required to use the ${provider} CrewAI agent.`,
    );
  }

  return {
    async invoke(prompt: string): Promise<string> {
      const response = provider === "gemini"
        ? await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${FREE_MODEL_IDS.gemini}:generateContent`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "x-goog-api-key": apiKey,
              },
              body: JSON.stringify({
                contents: [{ role: "user", parts: [{ text: prompt }] }],
                generationConfig: { maxOutputTokens: 2048 },
              }),
              signal: AbortSignal.timeout(45_000),
            },
          )
        : await fetch(
            provider === "openrouter"
              ? "https://openrouter.ai/api/v1/chat/completions"
              : "https://api.groq.com/openai/v1/chat/completions",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${apiKey}`,
                ...(provider === "openrouter"
                  ? {
                      "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL ?? "https://outskyz.com",
                      "X-Title": "Outskyz Crew",
                    }
                  : {}),
              },
              body: JSON.stringify({
                model: FREE_MODEL_IDS[provider],
                messages: [{ role: "user", content: prompt }],
                stream: false,
              }),
              signal: AbortSignal.timeout(45_000),
            },
          );

      const rawBody = await response.text();
      let payload: unknown = null;
      try {
        payload = rawBody ? JSON.parse(rawBody) : null;
      } catch {
        // Providers can return a gateway page or an empty response during outages.
      }
      if (!response.ok) {
        const body = payload as { error?: { message?: string }; message?: string } | null;
        throw new Error(
          `${provider} free-model request failed (${response.status}): ${body?.error?.message ?? body?.message ?? response.statusText}`,
        );
      }
      if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
        throw new Error(
          `${provider} free-model returned an empty or invalid response (${response.status}).`,
        );
      }

      if (provider === "gemini") {
        const geminiPayload = payload as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const text = geminiPayload.candidates?.[0]?.content?.parts
          ?.map((part) => part.text ?? "")
          .join("");
        if (!text) throw new Error("Gemini free model returned no text.");
        return text;
      }

      const chatPayload = payload as {
        choices?: Array<{ message?: { content?: string | Array<{ text?: string }> } }>;
      };
      const content = chatPayload.choices?.[0]?.message?.content;
      const text = typeof content === "string"
        ? content
        : content?.map((part) => part.text ?? "").join("");
      if (!text) throw new Error(`${provider} free model returned no text.`);
      return text;
    },
  } satisfies FreeCrewModel;
}
