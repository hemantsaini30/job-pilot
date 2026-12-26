// Server only: @react-pdf/renderer must never be imported by a Client Component
import {
  Document,
  Font,
  Link,
  Page,
  renderToBuffer,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";

import { DEGREE_OPTIONS } from "@/lib/profile-form";
import type { ProfileFormValues, ResumeRole, ResumeWording } from "@/types";

// Words split with a hyphen at a line end look careless on a resume
Font.registerHyphenationCallback((word) => [word]);

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

// Signs the built-in font lacks, with what to print instead
const REPLACEMENTS: [pattern: RegExp, replacement: string][] = [
  [/₹\s*/g, "INR "],
  [/→/g, "->"],
  [/≥/g, ">="],
  [/≤/g, "<="],
  [/[‐‑‒−]/g, "-"],
  [/[​-‍﻿]/g, ""],
  [/\s+/g, " "],
];

// Everything the built-in Helvetica can print (the Windows-1252 characters)
const UNPRINTABLE = /[^ -~ -ÿ€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ]/gu;

// The PDF cannot read the CSS tokens, so the template keeps to black
const styles = StyleSheet.create({
  page: {
    paddingVertical: 40,
    paddingHorizontal: 48,
    fontFamily: "Helvetica",
    fontSize: 10,
    color: "black",
  },
  name: {
    fontFamily: "Helvetica-Bold",
    fontSize: 20,
    textAlign: "center",
  },
  title: { marginTop: 6, fontSize: 11, textAlign: "center" },
  contact: { marginTop: 6, fontSize: 9, textAlign: "center" },
  links: { marginTop: 3, fontSize: 9, textAlign: "center" },
  contactLink: { color: "black", textDecoration: "none" },
  heading: {
    marginTop: 16,
    marginBottom: 7,
    paddingBottom: 3,
    borderBottomWidth: 0.75,
    borderBottomColor: "black",
    fontFamily: "Helvetica-Bold",
    fontSize: 10.5,
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  // lineHeight is worked out from the element's own fontSize, so both are set together
  paragraph: { fontSize: 10, lineHeight: 1.4 },
  nextRole: { marginTop: 8 },
  row: { flexDirection: "row", justifyContent: "space-between" },
  rowMain: { flex: 1, paddingRight: 12, fontFamily: "Helvetica-Bold" },
  company: { marginTop: 2 },
  bullet: { flexDirection: "row", marginTop: 3, paddingLeft: 4 },
  bulletMark: { width: 10, fontSize: 10, lineHeight: 1.4 },
  bulletText: { flex: 1, fontSize: 10, lineHeight: 1.4 },
});

export type ResumePdfInput = {
  profile: ProfileFormValues;
  wording: ResumeWording;
};

type Contact = { text: string; href?: string };

type RenderResult =
  | { success: true; pdf: Buffer }
  | { success: false; error: string };

function toMonthYear(value: string): string {
  const [year, month] = value.split("-");
  const name = MONTHS[Number(month) - 1];
  return year && name ? `${name} ${year}` : "";
}

function toPeriod(role: ResumeRole): string {
  const end = role.isCurrent ? "Present" : toMonthYear(role.endDate);
  return [toMonthYear(role.startDate), end].filter(Boolean).join(" – ");
}

// "Other" says nothing on a resume, so only the field of study is shown for it
function toQualification({ degree, field }: ProfileFormValues["education"]): string {
  const option = DEGREE_OPTIONS.find((item) => item.value === degree);
  const label = degree === "other" ? "" : (option?.label ?? "");
  return [label, field].filter(Boolean).join(", ");
}

/** Cleans every string that will be printed, and collects what the font cannot show */
function toPrintable(input: ResumePdfInput): {
  content: ResumePdfInput;
  unprintable: string[];
} {
  const unprintable = new Set<string>();

  const clean = (value: string): string => {
    const text = REPLACEMENTS.reduce(
      (current, [pattern, replacement]) =>
        current.replace(pattern, replacement),
      value.normalize("NFC"),
    ).trim();
    for (const character of text.match(UNPRINTABLE) ?? []) {
      unprintable.add(character);
    }
    return text;
  };

  const { profile, wording } = input;
  const content: ResumePdfInput = {
    profile: {
      ...profile,
      fullName: clean(profile.fullName),
      email: clean(profile.email),
      phone: clean(profile.phone),
      location: clean(profile.location),
      currentTitle: clean(profile.currentTitle),
      linkedinUrl: clean(profile.linkedinUrl),
      portfolioUrl: clean(profile.portfolioUrl),
      skills: profile.skills.map(clean).filter(Boolean),
      education: {
        degree: profile.education.degree,
        field: clean(profile.education.field),
        institution: clean(profile.education.institution),
        year: clean(profile.education.year),
      },
    },
    wording: {
      summary: clean(wording.summary),
      roles: wording.roles.map((role) => ({
        ...role,
        companyName: clean(role.companyName),
        jobTitle: clean(role.jobTitle),
        bullets: role.bullets.map(clean),
      })),
    },
  };

  return { content, unprintable: [...unprintable] };
}

function ResumeDocument({ profile, wording }: ResumePdfInput) {
  // Details on one line and links on the next, so neither is broken in an odd place
  const contactLines: Contact[][] = [
    [
      { text: profile.email, href: `mailto:${profile.email}` },
      { text: profile.phone },
      { text: profile.location },
    ],
    [profile.linkedinUrl, profile.portfolioUrl].map((url) => ({
      text: url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, ""),
      href: url,
    })),
  ]
    .map((line) => line.filter((contact) => contact.text))
    .filter((line) => line.length > 0);

  const qualification = toQualification(profile.education);
  const { institution, year } = profile.education;

  return (
    <Document
      title={`${profile.fullName} - Resume`}
      author={profile.fullName}
    >
      <Page size="A4" style={styles.page}>
        <Text style={styles.name}>{profile.fullName}</Text>
        {profile.currentTitle && (
          <Text style={styles.title}>{profile.currentTitle}</Text>
        )}
        {contactLines.map((line, lineIndex) => (
          <Text
            key={lineIndex}
            style={lineIndex === 0 ? styles.contact : styles.links}
          >
            {line.map((contact, index) => (
              <Text key={index}>
                {index > 0 && "  ·  "}
                {contact.href ? (
                  <Link src={contact.href} style={styles.contactLink}>
                    {contact.text}
                  </Link>
                ) : (
                  contact.text
                )}
              </Text>
            ))}
          </Text>
        ))}

        <Text style={styles.heading}>Summary</Text>
        <Text style={styles.paragraph}>{wording.summary}</Text>

        {wording.roles.length > 0 && (
          <View>
            <Text style={styles.heading}>Experience</Text>
            {wording.roles.map((role, index) => (
              <View
                key={index}
                style={index > 0 ? styles.nextRole : {}}
                wrap={false}
              >
                <View style={styles.row}>
                  <Text style={styles.rowMain}>
                    {role.jobTitle || role.companyName}
                  </Text>
                  <Text>{toPeriod(role)}</Text>
                </View>
                {role.jobTitle && role.companyName && (
                  <Text style={styles.company}>{role.companyName}</Text>
                )}
                {role.bullets.map((bullet, position) => (
                  <View key={position} style={styles.bullet}>
                    <Text style={styles.bulletMark}>•</Text>
                    <Text style={styles.bulletText}>{bullet}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        )}

        {profile.skills.length > 0 && (
          <View>
            <Text style={styles.heading}>Skills</Text>
            <Text style={styles.paragraph}>{profile.skills.join(", ")}</Text>
          </View>
        )}

        {(qualification || institution) && (
          <View wrap={false}>
            <Text style={styles.heading}>Education</Text>
            <View style={styles.row}>
              <Text style={styles.rowMain}>
                {qualification || institution}
              </Text>
              <Text>{year}</Text>
            </View>
            {qualification && institution && (
              <Text style={styles.company}>{institution}</Text>
            )}
          </View>
        )}
      </Page>
    </Document>
  );
}

// PDFKit writes each page's dictionary uncompressed, so the pages can be counted
function countPages(pdf: Buffer): number {
  return pdf.toString("latin1").match(/\/Type \/Page\b/g)?.length ?? 0;
}

/** Renders the one resume template, dropping the last bullets if it would not fit on a page */
export async function renderResumePdf(
  input: ResumePdfInput,
): Promise<RenderResult> {
  const { content, unprintable } = toPrintable(input);

  if (unprintable.length > 0) {
    return {
      success: false,
      error: `The resume template can't print these characters: ${unprintable.slice(0, 8).join(" ")}. Please replace them in your profile, save, and generate again.`,
    };
  }

  const longest = Math.max(
    0,
    ...content.wording.roles.map((role) => role.bullets.length),
  );
  let limit = longest;
  for (;;) {
    const pdf = await renderToBuffer(
      <ResumeDocument
        profile={content.profile}
        wording={{
          ...content.wording,
          roles: content.wording.roles.map((role) => ({
            ...role,
            bullets: role.bullets.slice(0, limit),
          })),
        }}
      />,
    );

    if (countPages(pdf) === 1) return { success: true, pdf };
    if (limit <= 1) {
      return {
        success: false,
        error:
          "Your profile is too long for a one page resume. Shorten your skills or job titles, save, and generate again.",
      };
    }
    limit -= 1;
  }
}
