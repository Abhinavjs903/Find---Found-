const GEMINI_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/interactions";
const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";

export type ProfileAudit = {
  overall_score: number;
  score_rationale: string;
  dimensions: Array<{
    name: string;
    score: number;
    evidence: string[];
    improvements: string[];
  }>;
  strengths: string[];
  priority_actions: Array<{
    priority: "high" | "medium" | "low";
    action: string;
    reason: string;
  }>;
  missing_information: string[];
  recruiter_summary: string;
};

export async function analyzeLinkedInProfile(profileText: string): Promise<ProfileAudit> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("Gemini API key is not configured on the server.");

  const prompt = `
You are a careful LinkedIn profile reviewer. Review only the profile text supplied below.
Do not invent employers, dates, metrics, skills, credentials, outcomes, or achievements.
If evidence is absent, say it is missing. Separate observed evidence from interpretation.
Give practical, specific improvements. Scores must be integers from 0 to 100 and should
reflect only evidence in the supplied text.

Return ONLY valid JSON matching this shape:
{
  "overall_score": 0,
  "score_rationale": "short explanation",
  "dimensions": [
    {"name":"Headline and positioning","score":0,"evidence":["..."],"improvements":["..."]},
    {"name":"About section","score":0,"evidence":["..."],"improvements":["..."]},
    {"name":"Experience and projects","score":0,"evidence":["..."],"improvements":["..."]},
    {"name":"Skills and credibility","score":0,"evidence":["..."],"improvements":["..."]},
    {"name":"Portfolio and featured work","score":0,"evidence":["..."],"improvements":["..."]},
    {"name":"Recruiter readiness","score":0,"evidence":["..."],"improvements":["..."]}
  ],
  "strengths":["..."],
  "priority_actions":[{"priority":"high","action":"...","reason":"..."}],
  "missing_information":["..."],
  "recruiter_summary":"..."
}
Keep each array concise. Do not infer a person's personality, protected traits, or private life.

PROFILE TEXT:
${profileText.slice(0, 40000)}
`;

  const response = await fetch(GEMINI_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify({ model: MODEL, input: prompt }),
    signal: AbortSignal.timeout(90_000),
  });

  if (!response.ok) {
    const detail = await response.text();
    if (response.status === 429) throw new Error("Gemini free-tier limit reached. Please wait and try again.");
    throw new Error(`Gemini request failed (${response.status}): ${detail.slice(0, 300)}`);
  }

  const payload = await response.json() as { output_text?: string };
  const output = payload.output_text?.trim();
  if (!output) throw new Error("Gemini returned an empty response.");

  const jsonText = output.replace(/^\`\`\`(?:json)?\s*/i, "").replace(/\s*\`\`\`$/, "");
  let parsed: ProfileAudit;
  try {
    parsed = JSON.parse(jsonText) as ProfileAudit;
  } catch {
    throw new Error("Gemini returned an unreadable audit. Please retry.");
  }

  if (
    !Number.isInteger(parsed.overall_score) ||
    parsed.overall_score < 0 ||
    parsed.overall_score > 100 ||
    !Array.isArray(parsed.dimensions) ||
    !Array.isArray(parsed.priority_actions)
  ) {
    throw new Error("Gemini returned an audit in an unexpected format. Please retry.");
  }

  return parsed;
}
