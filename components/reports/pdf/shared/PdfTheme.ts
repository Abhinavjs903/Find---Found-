
import { StyleSheet } from "@react-pdf/renderer";

export const PDF_COLORS = {
  navy: "#10233F",
  navyLight: "#1D3557",
  blue: "#3478F6",
  blueLight: "#EAF1FF",
  background: "#F4F7FB",
  white: "#FFFFFF",
  text: "#172B4D",
  muted: "#64748B",
  border: "#E2E8F0",
  green: "#16865B",
  greenLight: "#E8F6EF",
  orange: "#D97706",
  orangeLight: "#FFF4E5",
  red: "#DC4444",
  redLight: "#FDECEC",
  gray: "#94A3B8",
};

export const PDF_FONTS = {
  regular: "Helvetica",
  bold: "Helvetica-Bold",
};

export const pdfStyles = StyleSheet.create({
  page: {
    paddingTop: 38,
    paddingBottom: 48,
    paddingHorizontal: 38,
    backgroundColor: PDF_COLORS.background,
    fontFamily: PDF_FONTS.regular,
    fontSize: 9,
    color: PDF_COLORS.text,
  },
  pageHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 22,
  },
  brand: {
    fontSize: 11,
    fontFamily: PDF_FONTS.bold,
    color: PDF_COLORS.navy,
    letterSpacing: 1,
  },
  sectionLabel: {
    fontSize: 8,
    fontFamily: PDF_FONTS.bold,
    color: PDF_COLORS.blue,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 6,
  },
  pageTitle: {
    fontSize: 23,
    fontFamily: PDF_FONTS.bold,
    color: PDF_COLORS.navy,
    marginBottom: 7,
  },
  subtitle: {
    fontSize: 9,
    color: PDF_COLORS.muted,
    lineHeight: 1.5,
  },
  card: {
    backgroundColor: PDF_COLORS.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: PDF_COLORS.border,
    padding: 13,
  },
  cardTitle: {
    fontSize: 10,
    fontFamily: PDF_FONTS.bold,
    color: PDF_COLORS.navy,
    marginBottom: 8,
  },
  body: {
    fontSize: 9,
    color: PDF_COLORS.text,
    lineHeight: 1.5,
  },
  muted: {
    fontSize: 8,
    color: PDF_COLORS.muted,
    lineHeight: 1.4,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  divider: {
    height: 1,
    backgroundColor: PDF_COLORS.border,
    marginVertical: 10,
  },
  footer: {
    position: "absolute",
    bottom: 20,
    left: 38,
    right: 38,
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: PDF_COLORS.border,
    paddingTop: 8,
    fontSize: 7,
    color: PDF_COLORS.muted,
  },
  score: {
    fontSize: 32,
    fontFamily: PDF_FONTS.bold,
    color: PDF_COLORS.navy,
  },
  smallCaps: {
    fontSize: 7,
    fontFamily: PDF_FONTS.bold,
    color: PDF_COLORS.muted,
    letterSpacing: 0.7,
    textTransform: "uppercase",
  },
});
