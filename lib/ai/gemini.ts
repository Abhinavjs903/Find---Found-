const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

export type ProfileAudit = {
  overall_score: number;
  score_rationale: string;
  dimensions: Array<{ name: string; score: number; evidence: string[]; improvements: string[] }>;
  strengths: string[];
  priority_actions: Array<{ priority: "high" | "medium" | "low"; action: string; reason: string }>;
  missing_information: string[];
  recruiter_summary: string;
};

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function validateAudit(value: unknown): ProfileAudit {
  if (!value || typeof value !== "object") throw new Error("Gemini returned an invalid audit object.");
  const audit = value as Record<string, unknown>;
  const validScore = (score: unknown) => Number.isInteger(score) && Number(score) >= 0 && Number(score) <= 100;
  const validDimensions = Array.isArray(audit.dimensions) && audit.dimensions.every((item) => {
    if (!item || typeof item !== "object") return false;
    const dimension = item as Record<string, unknown>;
    return typeof dimension.name === "string" && validScore(dimension.score) && isStringArray(dimension.evidence) && isStringArray(dimension.improvements);
  });
  const validActions = Array.isArray(audit.priority_actions) && audit.priority_actions.every((item) => {
    if (!item || typeof item !== "object") return false;
    const action = item as Record<string, unknown>;
    return ["high", "medium", "low"].includes(String(action.priority)) && typeof action.action === "string" && typeof action.reason === "string";
  });
  if (!validScore(audit.overall_score) || typeof audit.score_rationale !== "string" || !validDimensions || !isStringArray(audit.strengths) || !validActions || !isStringArray(audit.missing_information) || typeof audit.recruiter_summary !== "string") {
    const receivedKeys = Object.keys(audit).join(", ") || "none";
    throw new Error("Gemini response did not match the required audit schema. Received keys: " + receivedKeys + ". Please retry.");
  }
  return audit as unknown as ProfileAudit;
}

export async function analyzeLinkedInProfile(profileText: string): Promise<ProfileAudit> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("Gemini API key is not configured on the server. Add GEMINI_API_KEY to .env.local and restart the dev server.");

  const prompt = [
    "You are a careful LinkedIn profile reviewer. Review only the profile text supplied below.",
    "Do not invent employers, dates, metrics, skills, credentials, outcomes, or achievements.",
    "If evidence is absent, say it is missing. Separate observed evidence from interpretation.",
    "Give practical, specific improvements. Scores must be integers from 0 to 100 and reflect only supplied evidence.",
    "Return only a JSON object with these keys: overall_score (integer), score_rationale (string), dimensions (array of objects with name, score, evidence, improvements), strengths (string array), priority_actions (array of objects with priority high/medium/low, action, reason), missing_information (string array), recruiter_summary (string).",
    "Include six dimensions: Headline and positioning; About section; Experience and projects; Skills and credibility; Portfolio and featured work; Recruiter readiness.",
    "Do not infer personality, protected traits, or private life.",
    "",
    "PROFILE TEXT:",
    profileText.slice(0, 40000)
  ].join("\n");

  let response: Response | undefined;
  const maxAttempts = 3;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      response = await fetch(API_BASE + "/" + MODEL + ":generateContent", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: "application/json",
            responseSchema: {
              type: "OBJECT",
              properties: {
                overall_score: { type: "INTEGER" },
                score_rationale: { type: "STRING" },
                dimensions: {
                  type: "ARRAY",
                  items: {
                    type: "OBJECT",
                    properties: {
                      name: { type: "STRING" },
                      score: { type: "INTEGER" },
                      evidence: { type: "ARRAY", items: { type: "STRING" } },
                      improvements: { type: "ARRAY", items: { type: "STRING" } }
                    },
                    required: ["name", "score", "evidence", "improvements"]
                  }
                },
                strengths: { type: "ARRAY", items: { type: "STRING" } },
                priority_actions: {
                  type: "ARRAY",
                  items: {
                    type: "OBJECT",
                    properties: {
                      priority: { type: "STRING", enum: ["high", "medium", "low"] },
                      action: { type: "STRING" },
                      reason: { type: "STRING" }
                    },
                    required: ["priority", "action", "reason"]
                  }
                },
                missing_information: { type: "ARRAY", items: { type: "STRING" } },
                recruiter_summary: { type: "STRING" }
              },
              required: ["overall_score", "score_rationale", "dimensions", "strengths", "priority_actions", "missing_information", "recruiter_summary"]
            }
          }
        }),
        signal: AbortSignal.timeout(30000)
      });
    } catch {
      if (attempt === maxAttempts) {
        throw new Error("Could not reach Gemini after 3 attempts. Check your connection and try again.");
      }
      await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
      continue;
    }

    if (response.ok) break;

    if ([500, 502, 503, 504, 408].includes(response.status) && attempt < maxAttempts) {
      await response.text();
      await new Promise((resolve) => setTimeout(resolve, attempt * 1500));
      continue;
    }
    break;
  }

  if (!response?.ok) {
    const status = response?.status ?? 502;
    const detail = response ? await response.text() : "";
    if (status === 429) throw new Error("Gemini rate limit reached. Check your AI Studio quota and try again later.");
    if (status === 503) throw new Error("Gemini is temporarily overloaded. We retried automatically, but it is still unavailable. Please try again in a few minutes.");
    if (status === 500 || status === 502 || status === 504) throw new Error("Gemini is temporarily unavailable after automatic retries. Please try again shortly.");
    if (status === 400 || status === 404) throw new Error("Gemini rejected the model or request (" + status + "). Check GEMINI_MODEL; current value: " + MODEL + ".");
    if (status === 403) throw new Error("Gemini denied access to this API key or project. Check Google AI Studio project access and API restrictions.");
    throw new Error("Gemini request failed (" + status + "): " + detail.slice(0, 250));
  }

  const payload = await response.json() as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> }; finishReason?: string }> };
  const candidate = payload.candidates?.[0];
  const output = candidate?.content?.parts?.map((part) => part.text || "").join("").trim();
  if (!output) throw new Error(candidate?.finishReason ? "Gemini returned no text (finish reason: " + candidate.finishReason + "). Please retry." : "Gemini returned an empty response. Please retry.");

  let parsed: unknown;
  try { parsed = JSON.parse(output); } catch { throw new Error("Gemini returned invalid JSON. Please retry."); }
  return validateAudit(parsed);
}
