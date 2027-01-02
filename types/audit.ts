
export type AuditPriority = "high" | "medium" | "low";

export type AuditStatus =
  | "strong"
  | "adequate"
  | "weak"
  | "missing";

export type AuditAction = {
  task: string;
  reason: string;
  priority: AuditPriority;
};

export type AuditReportData = {
  overall_score: number;
  confidence_level: "high" | "medium" | "low";
  score_rationale: string;

  health_distribution: {
    strong: number;
    adequate: number;
    weak: number;
    missing: number;
  };

  dimensions: Array<{
    name: string;
    score: number;
    weight: number;
    earned_points: number;
    evidence: string[];
    improvements: string[];
  }>;

  strengths: string[];

  what_works: Array<{
    title: string;
    detail: string;
  }>;

  what_holds_back: Array<{
    title: string;
    detail: string;
  }>;

  recruiter_perspective: string;
  founder_perspective: string;

  recruiter_readiness: Array<{
    area: string;
    status: AuditStatus;
    evidence: string;
  }>;

  top_corrections: Array<{
    section: string;
    priority: AuditPriority;
    current_content: string;
    recommended_content: string;
    reason: string;
    evidence_note: string;
  }>;

  recommended_headline: string;
  about_opening_rewrite: string;

  red_flags: Array<{
    severity: AuditPriority;
    issue: string;
    impact: string;
  }>;

  impact_effort: Array<{
    action: string;
    impact: AuditPriority;
    effort: AuditPriority;
  }>;

  featured_order: string[];

  action_plan: {
    next_24_hours: AuditAction[];
    next_7_days: AuditAction[];
    next_30_days: AuditAction[];
    next_90_days: AuditAction[];
  };

  final_verdict: string;
  missing_information: string[];
};
                                                                                                                                                                                                                                                                                                                                       