export type WorkAuthorization = "citizen" | "permanent_resident" | "visa_required";

export type ExperienceLevel = "junior" | "mid" | "senior" | "lead";

export type RemotePreference = "remote" | "onsite" | "hybrid" | "any";

export type WorkRole = {
  companyName: string;
  jobTitle: string;
  /** YYYY-MM, the value of a month input */
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  responsibilities: string;
};

export type Education = {
  degree: string;
  field: string;
  institution: string;
  year: string;
};

export type ProfileFormValues = {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  linkedinUrl: string;
  portfolioUrl: string;
  /** "" means not chosen yet, for this and the other two dropdown fields */
  workAuthorization: WorkAuthorization | "";
  currentTitle: string;
  experienceLevel: ExperienceLevel | "";
  yearsExperience: string;
  skills: string[];
  industries: string[];
  workExperience: WorkRole[];
  education: Education;
  jobTitlesSeeking: string;
  remotePreference: RemotePreference | "";
  salaryExpectation: string;
  preferredLocations: string;
};

/** One row of the Find Jobs table, with its values ready to print */
export type JobListItem = {
  id: string;
  company: string;
  title: string;
  matchScore: number | null;
  salary: string | null;
  foundAt: string;
};

/** One job as its own page prints it. null means the listing or the scoring did not say */
export type JobDetails = {
  title: string;
  company: string;
  location: string | null;
  salary: string | null;
  jobType: "fulltime" | "parttime" | "contract" | null;
  foundAt: string;
  matchScore: number | null;
  matchReason: string | null;
  matchedSkills: string[];
  missingSkills: string[];
  description: string | null;
  /** The listing that was found, and where to apply for it */
  postUrl: string | null;
  applyUrl: string | null;
};

/** How the Find Jobs list is filtered, ordered and paged. It lives in the page's address */
export type JobListView = {
  /** Matched against company and title. "" means no text filter */
  query: string;
  match: "all" | "high" | "low";
  sort: "score" | "newest" | "oldest";
  /** Counted from 1 */
  page: number;
};

/** What one search did, for the message under the search fields */
export type JobSearchSummary = {
  found: number;
  /** New to the user's list */
  saved: number;
  /** Saved ones that scored MATCH_THRESHOLD or more */
  strong: number;
  /** The country searched, as it reads in a sentence */
  country: string;
};

/** What a resume said, in the form's own shape. An empty value means it said nothing */
export type ResumeExtraction = Omit<ProfileFormValues, "email">;

/** A role as printed on a generated resume: the profile's facts, with rewritten bullets */
export type ResumeRole = WorkRole & { bullets: string[] };

/** The parts of a generated resume that the model writes */
export type ResumeWording = { summary: string; roles: ResumeRole[] };

/** The research on a job's company, as saved in jobs.company_research */
export type CompanyDossier = {
  companyOverview: string;
  techStack: string[];
  culture: string[];
  whyThisRole: string;
  yourEdge: string[];
  gapsToAddress: string[];
  smartQuestions: string[];
  interviewPrep: string[];
  /** The pages that were read. Empty when the company's website could not be */
  sources: string[];
};

/** One figure in the dashboard's stats row */
export type DashboardStat = {
  label: string;
  value: string;
  /** The change on the week before, shown in the badge. Left out when there is nothing to compare */
  trend?: number;
  note: string;
};

/** One line of the dashboard's Recent Activity, with its time ready to print */
export type ActivityItem = {
  id: string;
  /** The color of its dot */
  tone: "info" | "success";
  title: string;
  time: string;
};

/** One bar or point of a dashboard chart */
export type ChartPoint = { label: string; value: number };

export type DashboardCharts = {
  jobsFound: ChartPoint[];
  matchScores: ChartPoint[];
  research: ChartPoint[];
};
