const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const FALLBACK_MODEL =
  process.env.GEMINI_FALLBACK_MODEL ||
  (MODEL === "gemini-3.5-flash-lite" ? "gemini-3.6-flash" : "gemini-3.5-flash-lite");
const API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";
const RETRYABLE_STATUSES = new Set([408, 429, 500, 502, 503, 504]);

type Priority = "high" | "medium" | "low";
type Finding = { title: string; detail: string };
type Correction = { section: string; priority: Priority; current_content: string; recommended_content: string; reason: string; evidence_note: string };
type ActionItem = { task: string; reason: string; priority: Priority };

export type ProfileAudit = {
  overall_score: number;
  confidence_level: "high" | "medium" | "low";
  score_rationale: string;
  health_distribution: { strong: number; adequate: number; weak: number; missing: number };
  dimensions: Array<{ name: string; score: number; weight: number; earned_points: number; evidence: string[]; improvements: string[] }>;
  strengths: string[];
  what_works: Finding[];
  what_holds_back: Finding[];
  recruiter_perspective: string;
  founder_perspective: string;
  recruiter_readiness: Array<{ area: string; status: "strong" | "adequate" | "weak" | "missing"; evidence: string }>;
  top_corrections: Correction[];
  recommended_headline: string;
  about_opening_rewrite: string;
  red_flags: Array<{ severity: Priority; issue: string; impact: string }>;
  impact_effort: Array<{ action: string; impact: "high" | "medium" | "low"; effort: "high" | "medium" | "low" }>;
  featured_order: string[];
  action_plan: { next_24_hours: ActionItem[]; next_7_days: ActionItem[]; next_30_days: ActionItem[]; next_90_days: ActionItem[] };
  final_verdict: string;
  missing_information: string[];
};

function isRecord(value: unknown): value is Record<string, unknown> { return !!value && typeof value === "object" && !Array.isArray(value); }
function isStringArray(value: unknown): value is string[] { return Array.isArray(value) && value.every((item) => typeof item === "string"); }
function isScore(value: unknown): value is number { return Number.isInteger(value) && Number(value) >= 0 && Number(value) <= 100; }
function validateAudit(value: unknown): ProfileAudit {
  if (!isRecord(value)) throw new Error("Gemini returned an invalid audit object.");
  const keys = ["overall_score", "confidence_level", "score_rationale", "health_distribution", "dimensions", "strengths", "what_works", "what_holds_back", "recruiter_perspective", "founder_perspective", "recruiter_readiness", "top_corrections", "recommended_headline", "about_opening_rewrite", "red_flags", "impact_effort", "featured_order", "action_plan", "final_verdict", "missing_information"];
  const missing = keys.filter((key) => !(key in value));
  if (missing.length) throw new Error("Gemini audit is missing required fields: " + missing.join(", "));
  if (!isScore(value.overall_score) || !["high", "medium", "low"].includes(String(value.confidence_level)) || typeof value.score_rationale !== "string") throw new Error("Gemini returned invalid overall score or confidence.");
  const healthDistribution = value.health_distribution;
  if (
    !isRecord(healthDistribution) ||
    !["strong", "adequate", "weak", "missing"].every((k) =>
      isScore(healthDistribution[k])
    )
  ) {
    throw new Error("Gemini returned invalid health distribution.");
  }
  if (!Array.isArray(value.dimensions) || !value.dimensions.every((x) => isRecord(x) && typeof x.name === "string" && isScore(x.score) && isScore(x.weight) && isScore(x.earned_points) && isStringArray(x.evidence) && isStringArray(x.improvements))) throw new Error("Gemini returned invalid dimension scores.");
  if (!isStringArray(value.strengths) || !isStringArray(value.featured_order) || !isStringArray(value.missing_information)) throw new Error("Gemini returned invalid list fields.");
  const actionPlan = value.action_plan;
  if (!isRecord(actionPlan)) {
    throw new Error("Gemini returned an invalid action plan.");
  }
  const actionPlanKeys = [
    "next_24_hours",
    "next_7_days",
    "next_30_days",
    "next_90_days",
  ];
  if (
    !actionPlanKeys.every(
      (k) =>
        Array.isArray(actionPlan[k]) &&
        (actionPlan[k] as unknown[]).every(
          (x) =>
            isRecord(x) &&
            typeof x.task === "string" &&
            typeof x.reason === "string" &&
            ["high", "medium", "low"].includes(String(x.priority))
        )
    )
  ) {
    throw new Error("Gemini returned an invalid action plan.");
  }
  for (const key of ["what_works", "what_holds_back"] as const) { if (!Array.isArray(value[key]) || !value[key].every((x) => isRecord(x) && typeof x.title === "string" && typeof x.detail === "string")) throw new Error("Gemini returned invalid " + key + "."); }
  if (!Array.isArray(value.top_corrections) || !value.top_corrections.every((x) => isRecord(x) && typeof x.section === "string" && ["high", "medium", "low"].includes(String(x.priority)) && typeof x.current_content === "string" && typeof x.recommended_content === "string" && typeof x.reason === "string" && typeof x.evidence_note === "string")) throw new Error("Gemini returned invalid corrections.");
  if (
    !Array.isArray(value.red_flags) ||
    !value.red_flags.every(
      (x) =>
        isRecord(x) &&
        ["high", "medium", "low"].includes(String(x.severity)) &&
        typeof x.issue === "string" &&
        typeof x.impact === "string"
    ) ||
    !Array.isArray(value.impact_effort) ||
    !value.impact_effort.every(
      (x) =>
        isRecord(x) &&
        typeof x.action === "string" &&
        ["high", "medium", "low"].includes(String(x.impact)) &&
        ["high", "medium", "low"].includes(String(x.effort))
    ) ||
    !Array.isArray(value.recruiter_readiness) ||
    !value.recruiter_readiness.every(
      (x) =>
        isRecord(x) &&
        typeof x.area === "string" &&
        ["strong", "adequate", "weak", "missing"].includes(String(x.status)) &&
        typeof x.evidence === "string"
    )
  ) {
    throw new Error("Gemini returned invalid dashboard data.");
  }
  const strings = ["recruiter_perspective", "founder_perspective", "recommended_headline", "about_opening_rewrite", "final_verdict"];
  if (!strings.every((k) => typeof value[k] === "string")) throw new Error("Gemini returned invalid narrative fields.");
  return value as unknown as ProfileAudit;
}

const responseSchema = {
  type: "OBJECT",
  properties: {
    overall_score: { type: "INTEGER" }, confidence_level: { type: "STRING", enum: ["high", "medium", "low"] }, score_rationale: { type: "STRING" },
    health_distribution: { type: "OBJECT", properties: { strong: { type: "INTEGER" }, adequate: { type: "INTEGER" }, weak: { type: "INTEGER" }, missing: { type: "INTEGER" } }, required: ["strong", "adequate", "weak", "missing"] },
    dimensions: { type: "ARRAY", items: { type: "OBJECT", properties: { name: { type: "STRING" }, score: { type: "INTEGER" }, weight: { type: "INTEGER" }, earned_points: { type: "INTEGER" }, evidence: { type: "ARRAY", items: { type: "STRING" } }, improvements: { type: "ARRAY", items: { type: "STRING" } } }, required: ["name", "score", "weight", "earned_points", "evidence", "improvements"] } },
    strengths: { type: "ARRAY", items: { type: "STRING" } },
    what_works: { type: "ARRAY", items: { type: "OBJECT", properties: { title: { type: "STRING" }, detail: { type: "STRING" } }, required: ["title", "detail"] } },
    what_holds_back: { type: "ARRAY", items: { type: "OBJECT", properties: { title: { type: "STRING" }, detail: { type: "STRING" } }, required: ["title", "detail"] } },
    recruiter_perspective: { type: "STRING" }, founder_perspective: { type: "STRING" },
    recruiter_readiness: { type: "ARRAY", items: { type: "OBJECT", properties: { area: { type: "STRING" }, status: { type: "STRING", enum: ["strong", "adequate", "weak", "missing"] }, evidence: { type: "STRING" } }, required: ["area", "status", "evidence"] } },
    top_corrections: { type: "ARRAY", items: { type: "OBJECT", properties: { section: { type: "STRING" }, priority: { type: "STRING", enum: ["high", "medium", "low"] }, current_content: { type: "STRING" }, recommended_content: { type: "STRING" }, reason: { type: "STRING" }, evidence_note: { type: "STRING" } }, required: ["section", "priority", "current_content", "recommended_content", "reason", "evidence_note"] } },
    recommended_headline: { type: "STRING" }, about_opening_rewrite: { type: "STRING" },
    red_flags: { type: "ARRAY", items: { type: "OBJECT", properties: { severity: { type: "STRING", enum: ["high", "medium", "low"] }, issue: { type: "STRING" }, impact: { type: "STRING" } }, required: ["severity", "issue", "impact"] } },
    impact_effort: { type: "ARRAY", items: { type: "OBJECT", properties: { action: { type: "STRING" }, impact: { type: "STRING", enum: ["high", "medium", "low"] }, effort: { type: "STRING", enum: ["high", "medium", "low"] } }, required: ["action", "impact", "effort"] } },
    featured_order: { type: "ARRAY", items: { type: "STRING" } },
    action_plan: { type: "OBJECT", properties: { next_24_hours: { type: "ARRAY", items: { type: "OBJECT", properties: { task: { type: "STRING" }, reason: { type: "STRING" }, priority: { type: "STRING", enum: ["high", "medium", "low"] } }, required: ["task", "reason", "priority"] } }, next_7_days: { type: "ARRAY", items: { type: "OBJECT", properties: { task: { type: "STRING" }, reason: { type: "STRING" }, priority: { type: "STRING", enum: ["high", "medium", "low"] } }, required: ["task", "reason", "priority"] } }, next_30_days: { type: "ARRAY", items: { type: "OBJECT", properties: { task: { type: "STRING" }, reason: { type: "STRING" }, priority: { type: "STRING", enum: ["high", "medium", "low"] } }, required: ["task", "reason", "priority"] } }, next_90_days: { type: "ARRAY", items: { type: "OBJECT", properties: { task: { type: "STRING" }, reason: { type: "STRING" }, priority: { type: "STRING", enum: ["high", "medium", "low"] } }, required: ["task", "reason", "priority"] } } }, required: ["next_24_hours", "next_7_days", "next_30_days", "next_90_days"] },
    final_verdict: { type: "STRING" }, missing_information: { type: "ARRAY", items: { type: "STRING" } }
  },
  required: ["overall_score", "confidence_level", "score_rationale", "health_distribution", "dimensions", "strengths", "what_works", "what_holds_back", "recruiter_perspective", "founder_perspective", "recruiter_readiness", "top_corrections", "recommended_headline", "about_opening_rewrite", "red_flags", "impact_effort", "featured_order", "action_plan", "final_verdict", "missing_information"]
};

export async function analyzeLinkedInProfile(profileText: string): Promise<ProfileAudit> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("Gemini API key is not configured on the server.");
  const prompt = [
    "You are a rigorous LinkedIn profile auditor. Analyze only the supplied exported profile text. Do not invent employers, dates, metrics, skills, credentials, achievements, or outcomes.",
    "Create an executive dashboard and a detailed correction plan. Return only JSON matching the supplied response schema.",
    "Scoring: use six dimensions: Headline and positioning, About section, Experience and projects, Skills and credibility, Featured work and portfolio, Recruiter readiness. Set weights totaling 100. earned_points must equal rounded score multiplied by weight divided by 100. Overall score must equal sum of earned_points, rounded to nearest integer.",
    "health_distribution counts dimensions by score: strong 80-100, adequate 60-79, weak 1-59, missing 0 or no evidence. The four counts must sum to six. confidence_level reflects completeness and quality of extracted profile evidence, not confidence in your writing.",
    "What works and what holds back must be evidence-based. Recruiter and founder perspectives must be distinct and grounded. Readiness statuses must reflect evidence only.",
    "For top corrections, quote current_content only when that exact content exists in the source. If absent, write Not present in supplied profile. recommended_content must not fabricate personal facts; use clearly marked placeholders such as [project outcome] where evidence is needed.",
    "Headline and About rewrites must use only verified facts from the source. If too little evidence exists, provide a fill-in template and explain what is missing.",
    "Red flags are profile presentation gaps, not judgments about the person. Impact/effort actions should be concrete. Featured order should recommend evidence assets, not claim they already exist.",
    "Provide practical action plans for next 24 hours, 7 days, 30 days and 90 days. Avoid generic filler. If evidence is missing, state it explicitly.",
    "Do not infer personality, protected traits, health, religion, political views, or private life. Do not treat absence from this PDF as proof that the person lacks a skill or experience.",
    "", "PROFILE TEXT:", profileText.slice(0, 40000)
  ].join("\n");
  let response: Response | undefined;
  let lastError = "Gemini did not return a response.";
  const models = [...new Set([MODEL, FALLBACK_MODEL])];

  // Three calls at most: retry the primary once, then try one fallback model.
  for (let modelIndex = 0; modelIndex < models.length && !response?.ok; modelIndex += 1) {
    const model = models[modelIndex];
    const attemptsForModel = modelIndex === 0 ? 2 : 1;

    for (let attempt = 1; attempt <= attemptsForModel; attempt += 1) {
      try {
        console.log("Gemini request diagnostics:", {
          model,
          attempt,
          promptCharacters: prompt.length,
          schemaProperties: Object.keys(responseSchema.properties).length,
        });

        const candidate = await fetch(`${API_BASE}/${model}:generateContent`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.2,
              responseMimeType: "application/json",
              responseSchema,
            },
          }),
          signal: AbortSignal.timeout(30000),
        });

        if (candidate.ok) {
          response = candidate;
          break;
        }

        const detail = await candidate.text();
        lastError = `Gemini ${model} returned HTTP ${candidate.status}: ${detail.slice(0, 500)}`;
        console.error(lastError);

        if (!RETRYABLE_STATUSES.has(candidate.status)) {
          break;
        }

        // Retry the primary once with backoff; after that, move to the fallback.
        if (modelIndex === 0 && attempt < attemptsForModel) {
          const retryAfter = Number(candidate.headers.get("retry-after"));
          const delayMs = Number.isFinite(retryAfter) && retryAfter > 0
            ? Math.min(retryAfter * 1000, 10000)
            : 2000;
          await new Promise((resolve) => setTimeout(resolve, delayMs));
          continue;
        }
        break;
      } catch (error) {
        lastError = error instanceof Error ? error.message : String(error);
        console.error(`Gemini request failed for ${model} (attempt ${attempt}/${attemptsForModel}):`, lastError);

        if (modelIndex === 0 && attempt < attemptsForModel) {
          await new Promise((resolve) => setTimeout(resolve, 2000));
          continue;
        }
        break;
      }
    }
  }

  if (!response?.ok) {
    if (/HTTP 503/.test(lastError)) {
      throw new Error("Gemini is temporarily overloaded on the available models. Please wait a minute and try again.");
    }
    if (/HTTP 429/.test(lastError)) {
      throw new Error("Gemini rate limit reached. Check your AI Studio quota and try again later.");
    }
    if (/HTTP 403/.test(lastError)) {
      throw new Error("Gemini denied access to this API key or project. Check Google AI Studio project access and API restrictions.");
    }
    if (/HTTP 400|HTTP 404/.test(lastError)) {
      throw new Error("Gemini rejected the model or request. Check GEMINI_MODEL and GEMINI_FALLBACK_MODEL.");
    }
    throw new Error(`Gemini request failed after retry and fallback: ${lastError}`);
  }
  const payload = await response.json() as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> }; finishReason?: string }> };
  const candidate = payload.candidates?.[0];
  const output = candidate?.content?.parts?.map((part) => part.text || "").join("").trim();
  if (!output) throw new Error(candidate?.finishReason ? "Gemini returned no text (finish reason: " + candidate.finishReason + "). Please retry." : "Gemini returned an empty response. Please retry.");
  let parsed: unknown;
  try { parsed = JSON.parse(output); } catch { throw new Error("Gemini returned invalid JSON. Please retry."); }
  return validateAudit(parsed);
}
