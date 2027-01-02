
import {
  View,
  Text,
  StyleSheet,
} from "@react-pdf/renderer";

import {
  PDF_COLORS,
  pdfStyles,
} from "./PdfTheme";

type ScoreCardProps = {
  label: string;
  score: number;
  description?: string;
};

export function ScoreCard({
  label,
  score,
  description,
}: ScoreCardProps) {
  const safeScore = Math.max(0, Math.min(100, score));

  return (
    <View style={styles.scoreCard}>
      <Text style={pdfStyles.smallCaps}>{label}</Text>
      <Text style={pdfStyles.score}>{safeScore}</Text>
      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${safeScore}%`,
              backgroundColor:
                safeScore >= 75
                  ? PDF_COLORS.green
                  : safeScore >= 50
                    ? PDF_COLORS.blue
                    : PDF_COLORS.orange,
            },
          ]}
        />
      </View>
      {description ? (
        <Text style={pdfStyles.muted}>{description}</Text>
      ) : null}
    </View>
  );
}

type SectionHeadingProps = {
  title: string;
  subtitle?: string;
};

export function SectionHeading({
  title,
  subtitle,
}: SectionHeadingProps) {
  return (
    <View style={styles.sectionHeading}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {subtitle ? (
        <Text style={pdfStyles.muted}>{subtitle}</Text>
      ) : null}
    </View>
  );
}

type StatusPillProps = {
  status: "strong" | "adequate" | "weak" | "missing";
};

export function StatusPill({ status }: StatusPillProps) {
  const palette = {
    strong: {
      background: PDF_COLORS.greenLight,
      color: PDF_COLORS.green,
    },
    adequate: {
      background: PDF_COLORS.blueLight,
      color: PDF_COLORS.blue,
    },
    weak: {
      background: PDF_COLORS.orangeLight,
      color: PDF_COLORS.orange,
    },
    missing: {
      background: PDF_COLORS.redLight,
      color: PDF_COLORS.red,
    },
  }[status];

  return (
    <View
      style={[
        styles.pill,
        { backgroundColor: palette.background },
      ]}
    >
      <Text style={[styles.pillText, { color: palette.color }]}>
        {status.toUpperCase()}
      </Text>
    </View>
  );
}

type BulletListProps = {
  items: string[];
  bulletColor?: string;
};

export function BulletList({
  items,
  bulletColor = PDF_COLORS.blue,
}: BulletListProps) {
  if (!items?.length) {
    return <Text style={pdfStyles.muted}>No information available.</Text>;
  }

  return (
    <View style={styles.bulletList}>
      {items.map((item, index) => (
        <View key={`${index}-${item.slice(0, 20)}`} style={styles.bulletRow}>
          <View
            style={[
              styles.bullet,
              { backgroundColor: bulletColor },
            ]}
          />
          <Text style={styles.bulletText}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

type InsightCardProps = {
  title: string;
  detail: string;
  tone?: "positive" | "warning" | "neutral";
};

export function InsightCard({
  title,
  detail,
  tone = "neutral",
}: InsightCardProps) {
  const accent =
    tone === "positive"
      ? PDF_COLORS.green
      : tone === "warning"
        ? PDF_COLORS.orange
        : PDF_COLORS.blue;

  return (
    <View style={styles.insightCard}>
      <View style={[styles.insightAccent, { backgroundColor: accent }]} />
      <View style={styles.insightContent}>
        <Text style={styles.insightTitle}>{title}</Text>
        <Text style={pdfStyles.body}>{detail}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scoreCard: {
    flexGrow: 1,
    backgroundColor: PDF_COLORS.white,
    borderWidth: 1,
    borderColor: PDF_COLORS.border,
    borderRadius: 10,
    padding: 13,
    gap: 7,
  },

  progressTrack: {
    height: 6,
    backgroundColor: PDF_COLORS.border,
    borderRadius: 4,
    overflow: "hidden",
  },

  progressFill: {
    height: 6,
    borderRadius: 4,
  },

  sectionHeading: {
    marginBottom: 10,
    gap: 4,
  },

  sectionTitle: {
    fontSize: 13,
    fontFamily: "Helvetica-Bold",
    color: PDF_COLORS.navy,
  },

  pill: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },

  pillText: {
    fontSize: 7,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 0.4,
  },

  bulletList: {
    gap: 7,
  },

  bulletRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 7,
  },

  bullet: {
    width: 5,
    height: 5,
    borderRadius: 3,
    marginTop: 4,
  },

  bulletText: {
    flex: 1,
    fontSize: 8.5,
    lineHeight: 1.45,
    color: PDF_COLORS.text,
  },

  insightCard: {
    flexDirection: "row",
    backgroundColor: PDF_COLORS.white,
    borderWidth: 1,
    borderColor: PDF_COLORS.border,
    borderRadius: 8,
    overflow: "hidden",
  },

  insightAccent: {
    width: 4,
  },

  insightContent: {
    flex: 1,
    padding: 10,
    gap: 5,
  },

  insightTitle: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: PDF_COLORS.navy,
  },
});
