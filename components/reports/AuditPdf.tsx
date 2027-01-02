
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";

export type AuditReportData = {
  overall_score: number;
  confidence_level: "high" | "medium" | "low";
  score_rationale: string;
  recruiter_perspective: string;
  dimensions: Array<{
    name: string;
    score: number;
    evidence: string[];
    improvements: string[];
  }>;
  strengths: string[];
  missing_information: string[];
  red_flags: Array<{
    severity: string;
    issue: string;
    impact: string;
  }>;
  action_plan: {
    next_7_days: Array<{
      task: string;
      reason: string;
      priority: string;
    }>;
  };
  final_verdict: string;
};

type AuditPdfProps = {
  audit: AuditReportData;
  reportDate: string;
  reportTitle?: string;
};

const styles = StyleSheet.create({
  page: {
    paddingTop: 42,
    paddingBottom: 48,
    paddingHorizontal: 42,
    fontFamily: "Helvetica",
    fontSize: 10,
    color: "#18243A",
    backgroundColor: "#FFFFFF",
  },
  header: {
    borderBottomWidth: 2,
    borderBottomColor: "#315EFB",
    paddingBottom: 12,
    marginBottom: 24,
  },
  brand: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#315EFB",
  },
  subtitle: {
    fontSize: 9,
    color: "#667085",
    marginTop: 5,
  },
  heading: {
    fontSize: 17,
    fontWeight: "bold",
    marginBottom: 12,
    color: "#101B33",
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#315EFB",
    marginBottom: 8,
  },
  paragraph: {
    fontSize: 9,
    lineHeight: 1.6,
    color: "#475467",
  },
  scoreCard: {
    padding: 20,
    backgroundColor: "#F3F6FF",
    borderRadius: 8,
    marginBottom: 20,
  },
  score: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#315EFB",
  },
  scoreLabel: {
    fontSize: 9,
    color: "#667085",
    marginTop: 4,
  },
  dimension: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#EAECF0",
  },
  dimensionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 5,
  },
  dimensionName: {
    fontSize: 10,
    fontWeight: "bold",
  },
  dimensionScore: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#315EFB",
  },
  bullet: {
    fontSize: 9,
    lineHeight: 1.5,
    marginBottom: 4,
    color: "#475467",
  },
  footer: {
    position: "absolute",
    bottom: 20,
    left: 42,
    right: 42,
    borderTopWidth: 1,
    borderTopColor: "#EAECF0",
    paddingTop: 8,
    fontSize: 8,
    color: "#98A2B3",
    textAlign: "center",
  },
});

function Header({ date }: { date: string }) {
  return (
    <View style={styles.header}>
      <Text style={styles.brand}>FIND FOUND</Text>
      <Text style={styles.subtitle}>
        LINKEDIN PROFILE INTELLIGENCE REPORT · {date}
      </Text>
    </View>
  );
}

function Footer() {
  return (
    <Text
      style={styles.footer}
      render={({ pageNumber, totalPages }) =>
        `Find Found | Confidential Assessment | Page ${pageNumber} of ${totalPages}`
      }
      fixed
    />
  );
}

function BulletList({ items }: { items: string[] }) {
  if (!items?.length) {
    return <Text style={styles.paragraph}>No information available.</Text>;
  }

  return (
    <View>
      {items.map((item, index) => (
        <Text key={index} style={styles.bullet}>
          {"• "}{item}
        </Text>
      ))}
    </View>
  );
}

export default function AuditPdf({
  audit,
  reportDate,
  reportTitle = "LinkedIn Profile Audit",
}: AuditPdfProps) {
  return (
    <Document title={reportTitle} author="Find Found">
      {/* PAGE 1: EXECUTIVE SUMMARY */}
      <Page size="A4" style={styles.page}>
        <Header date={reportDate} />

        <Text style={styles.heading}>Executive Summary</Text>

        <View style={styles.scoreCard}>
          <Text style={styles.score}>
            {audit.overall_score}/100
          </Text>
          <Text style={styles.scoreLabel}>
            Overall Profile Score
          </Text>
          <Text style={styles.paragraph}>
            Confidence: {audit.confidence_level}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Score Rationale</Text>
          <Text style={styles.paragraph}>
            {audit.score_rationale}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recruiter Perspective</Text>
          <Text style={styles.paragraph}>
            {audit.recruiter_perspective}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Final Verdict</Text>
          <Text style={styles.paragraph}>
            {audit.final_verdict}
          </Text>
        </View>

        <Footer />
      </Page>

      {/* PAGE 2: DIMENSION ANALYSIS */}
      <Page size="A4" style={styles.page} wrap>
        <Header date={reportDate} />

        <Text style={styles.heading}>Detailed Assessment</Text>

        {audit.dimensions.map((dimension, index) => (
          <View key={index} style={styles.dimension} wrap={false}>
            <View style={styles.dimensionHeader}>
              <Text style={styles.dimensionName}>
                {dimension.name}
              </Text>
              <Text style={styles.dimensionScore}>
                {dimension.score}/100
              </Text>
            </View>

            <Text style={styles.sectionTitle}>Evidence Found</Text>
            <BulletList items={dimension.evidence} />

            <Text style={styles.sectionTitle}>
              Recommended Improvements
            </Text>
            <BulletList items={dimension.improvements} />
          </View>
        ))}

        <Footer />
      </Page>

      {/* PAGE 3: RECOMMENDATIONS */}
      <Page size="A4" style={styles.page} wrap>
        <Header date={reportDate} />

        <Text style={styles.heading}>Recommendations & Action Plan</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Profile Strengths</Text>
          <BulletList items={audit.strengths} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Missing Information</Text>
          <BulletList items={audit.missing_information} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Red Flags</Text>
          {audit.red_flags.map((flag, index) => (
            <View key={index} style={{ marginBottom: 8 }}>
              <Text style={styles.dimensionName}>
                [{flag.severity.toUpperCase()}] {flag.issue}
              </Text>
              <Text style={styles.paragraph}>{flag.impact}</Text>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>7-Day Action Plan</Text>

          {audit.action_plan.next_7_days.map((item, index) => (
            <View key={index} style={{ marginBottom: 10 }}>
              <Text style={styles.dimensionName}>
                {index + 1}. {item.task}
              </Text>
              <Text style={styles.paragraph}>{item.reason}</Text>
              <Text style={styles.subtitle}>
                Priority: {item.priority}
              </Text>
            </View>
          ))}
        </View>

        <Footer />
      </Page>
    </Document>
  );
}
