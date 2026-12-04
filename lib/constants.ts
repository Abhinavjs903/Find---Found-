export const product = {
  name: "Find Found",
  tagline: "Find the right profile. Find the right people.",
  description:
    "A professional intelligence workspace for profile health checks and AI-powered people discovery.",
} as const;

export const modules = [
  {
    number: "01",
    eyebrow: "PROFILE INTELLIGENCE",
    title: "LinkedIn Health Checker",
    description:
      "Understand how your professional profile is perceived. Get an evidence-backed health score, candid feedback, and a prioritized improvement plan.",
    href: "/health-checker",
    status: "Building first",
    accent: "blue",
    features: [
      "LinkedIn URL or PDF input",
      "10-dimension profile audit",
      "Recruiter and founder perspectives",
      "Executive PDF report",
    ],
  },
  {
    number: "02",
    eyebrow: "PEOPLE INTELLIGENCE",
    title: "AI People Discovery",
    description:
      "Describe who you need and why. Discover relevant professionals, compare their fit against your brief, and export a sourced shortlist.",
    href: "/people-discovery",
    status: "Coming next",
    accent: "green",
    features: [
      "Natural-language search brief",
      "Public-source candidate discovery",
      "Compatibility and evidence scores",
      "Ranked shortlist PDF",
    ],
  },
] as const;
