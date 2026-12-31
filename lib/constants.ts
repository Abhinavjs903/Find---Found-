export const product = {
  name: "Find Found",
  tagline: "Find the right profile. Find the right people.",
  description:
    "A professional intelligence workspace for evidence-led LinkedIn profile reviews and structured people-search briefs.",
} as const;

export const modules = [
  {
    number: "01",
    eyebrow: "PROFILE INTELLIGENCE",
    title: "LinkedIn Health Checker",
    description:
      "Upload a text-based LinkedIn PDF and get an AI-assisted profile review with evidence, section-level feedback, and a prioritized action plan.",
    href: "/health-checker",
    status: "PDF audit available",
    accent: "blue",
    features: [
      "LinkedIn PDF upload (up to 10 MB)",
      "Evidence-backed profile score",
      "Recruiter perspective and section review",
      "Prioritized improvement plan",
    ],
  },
  {
    number: "02",
    eyebrow: "PEOPLE INTELLIGENCE",
    title: "AI People Discovery",
    description:
      "Turn a hiring, networking, or partnership goal into a structured search brief with location and work-preference filters.",
    href: "/people-discovery",
    status: "Brief builder available",
    accent: "green",
    features: [
      "Natural-language search brief",
      "Location and work-mode filters",
      "Optional supporting document selection",
      "Candidate discovery integration not yet connected",
    ],
  },
] as const;
