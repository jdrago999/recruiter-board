import type { NewContact, NewMatch } from "@/db/schema";
import type { Profile } from "@/lib/profile";
import { overallScore } from "@/lib/scoring";

// Every person and company in this file is invented.
// The GitHub links are placeholders: real, well-known profiles of unrelated people.

const contact = (
  id: string,
  firstName: string,
  lastName: string,
  position: string,
  company: string,
  connectedOn: string,
  email: string | null,
  profile: Profile | null,
  githubUrl?: string,
): NewContact => ({
  id, firstName, lastName, position, company, connectedOn, email, profile, githubUrl,
  linkedinUrl: `https://linkedin.example/in/${id}`,
  isSample: true,
});

export const sampleContacts: NewContact[] = [
  contact("viktor-hale", "Viktor", "Hale", "Staff Infrastructure Engineer", "Vectorlane", "2020-01-23", "viktor.hale@mail.example", {
    location: "Oakland, CA", yearsExperience: 12, sources: ["Resume", "Recruiter notes"],
    history: [{ title: "Staff Infrastructure Engineer", company: "Vectorlane", years: "2021 to now" }, { title: "Senior Backend Engineer", company: "Parcelwise", years: "2014 to 2021" }],
  }, "https://github.com/torvalds"),
  contact("priya-raman", "Priya", "Raman", "Senior Backend Engineer", "Hookstream", "2023-04-12", "priya.raman@mail.example", {
    location: "San Francisco, CA", yearsExperience: 9, sources: ["Resume"],
    history: [{ title: "Senior Backend Engineer", company: "Hookstream", years: "2021 to now" }, { title: "Backend Engineer", company: "Medloom", years: "2017 to 2021" }],
  }, "https://github.com/mitchellh"),
  contact("greg-hathaway", "Greg", "Hathaway", "Lead API Engineer", "Payquill", "2018-08-27", null, {
    location: "Boulder, CO", yearsExperience: 13, sources: ["Resume"],
    history: [{ title: "Lead API Engineer", company: "Payquill", years: "2017 to now" }, { title: "Backend Engineer", company: "Tallyroom", years: "2013 to 2017" }],
  }, "https://github.com/tiangolo"),
  contact("sofia-lindqvist", "Sofia", "Lindqvist", "Senior Platform Engineer", "Streamyard Media", "2023-06-17", null, {
    location: "Seattle, WA", yearsExperience: 7, sources: ["LinkedIn profile PDF"],
    history: [{ title: "Senior Platform Engineer", company: "Streamyard Media", years: "2022 to now" }, { title: "Platform Engineer", company: "Nordvik Maps", years: "2019 to 2022" }],
  }, "https://github.com/bradfitz"),
  contact("tomas-figueroa", "Tomás", "Figueroa", "Backend Engineer", "Pillbox Pharmacy", "2024-07-08", null, {
    location: "San Jose, CA", yearsExperience: 4, sources: ["Resume"],
    history: [{ title: "Backend Engineer", company: "Pillbox Pharmacy", years: "2024 to now" }, { title: "Junior Developer", company: "Bright Aisle", years: "2022 to 2024" }],
  }, "https://github.com/BurntSushi"),
  contact("aisha-bello", "Aisha", "Bello", "Site Reliability Engineer", "Vectorlane", "2025-01-15", null, null, "https://github.com/thockin"),
  contact("noor-siddiqui", "Noor", "Siddiqui", "Senior Data Engineer", "Payquill", "2022-03-14", "noor.s@mail.example", {
    location: "San Francisco, CA", yearsExperience: 8, sources: ["Resume", "Recruiter notes"],
    history: [{ title: "Senior Data Engineer", company: "Payquill", years: "2021 to now" }, { title: "Data Engineer", company: "Shelfcount", years: "2018 to 2021" }],
  }, "https://github.com/wesm"),
  contact("arjun-mehta", "Arjun", "Mehta", "Data Infrastructure Engineer", "Tracegrid", "2022-10-05", null, {
    location: "Berkeley, CA", yearsExperience: 6, sources: ["Resume"],
    history: [{ title: "Data Infrastructure Engineer", company: "Tracegrid", years: "2022 to now" }, { title: "Software Engineer", company: "Nordvik Maps", years: "2020 to 2022" }],
  }, "https://github.com/alexey-milovidov"),
  contact("laila-haddad", "Laila", "Haddad", "Analytics Engineer", "Coppergate Bank", "2024-09-10", null, {
    location: "New York, NY", yearsExperience: 5, sources: ["LinkedIn profile PDF"],
    history: [{ title: "Analytics Engineer", company: "Coppergate Bank", years: "2023 to now" }, { title: "BI Analyst", company: "Shelfcount", years: "2021 to 2023" }],
  }, "https://github.com/hadley"),
  contact("sam-pruitt", "Sam", "Pruitt", "Data Analyst", "Tutorbridge", "2025-03-28", null, null, "https://github.com/mwaskom"),
  contact("wei-chen-lau", "Wei-Chen", "Lau", "Senior Full Stack Engineer", "Promptyard", "2020-06-21", "weichen@mail.example", {
    location: "San Francisco, CA", yearsExperience: 6, sources: ["Resume", "Recruiter notes"],
    history: [{ title: "Senior Full Stack Engineer", company: "Promptyard", years: "2023 to now" }, { title: "Full Stack Engineer", company: "Tutorbridge", years: "2020 to 2023" }],
  }, "https://github.com/dhh"),
  contact("felix-brandt", "Felix", "Brandt", "Frontend Engineer", "Tracegrid", "2023-10-02", null, {
    location: "Los Angeles, CA", yearsExperience: 5, sources: ["Resume"],
    history: [{ title: "Frontend Engineer", company: "Tracegrid", years: "2022 to now" }, { title: "Web Developer", company: "Lanternfish Studio", years: "2021 to 2022" }],
  }, "https://github.com/antirez"),
  contact("hannah-voss", "Hannah", "Voss", "Product Engineer", "Tallyroom", "2023-12-11", null, {
    location: "Portland, OR", yearsExperience: 4, sources: ["LinkedIn profile PDF"],
    history: [{ title: "Product Engineer", company: "Tallyroom", years: "2024 to now" }, { title: "Software Engineer", company: "Bookstall", years: "2022 to 2024" }],
  }, "https://github.com/gaearon"),
  contact("marcus-oyelaran", "Marcus", "Oyelaran", "Solutions Engineer", "Promptyard", "2021-09-30", "marcus.o@mail.example", {
    location: "San Francisco, CA", yearsExperience: 8, sources: ["Resume", "Recruiter notes"],
    history: [{ title: "Solutions Engineer", company: "Promptyard", years: "2023 to now" }, { title: "Integrations Engineer", company: "Labrelay", years: "2018 to 2023" }],
  }, "https://github.com/simonw"),
  contact("elena-markovic", "Elena", "Marković", "Applied AI Engineer", "Harborview Claims", "2022-05-05", null, {
    location: "Sacramento, CA", yearsExperience: 6, sources: ["Resume"],
    history: [{ title: "Applied AI Engineer", company: "Harborview Claims", years: "2023 to now" }, { title: "Machine Learning Engineer", company: "Orchard Optics", years: "2020 to 2023" }],
  }, "https://github.com/karpathy"),
  contact("omar-farouk", "Omar", "Farouk", "Sales Engineer", "Tracegrid", "2020-09-08", null, {
    location: "Austin, TX", yearsExperience: 10, sources: ["LinkedIn profile PDF"],
    history: [{ title: "Sales Engineer", company: "Tracegrid", years: "2020 to now" }, { title: "Support Engineer", company: "Freightline Labs", years: "2016 to 2020" }],
  }, "https://github.com/sindresorhus"),
  contact("carmen-ibarra", "Carmen", "Ibarra", "Senior Product Designer", "Tracegrid", "2021-05-19", "carmen.ibarra@mail.example", {
    location: "San Francisco, CA", yearsExperience: 9, sources: ["Portfolio", "Resume"],
    history: [{ title: "Senior Product Designer", company: "Tracegrid", years: "2020 to now" }, { title: "Product Designer", company: "Bookstall", years: "2017 to 2020" }],
  }),
  contact("jonah-whitlock", "Jonah", "Whitlock", "Product Designer", "Deskflow", "2024-02-26", null, {
    location: "Salt Lake City, UT", yearsExperience: 5, sources: ["Portfolio"],
    history: [{ title: "Product Designer", company: "Deskflow", years: "2023 to now" }, { title: "UI Designer", company: "Lanternfish Studio", years: "2021 to 2023" }],
  }),
  contact("mei-tanaka", "Mei", "Tanaka", "UX Researcher", "Hookstream", "2022-08-09", null, {
    location: "Oakland, CA", yearsExperience: 6, sources: ["LinkedIn profile PDF"],
    history: [{ title: "UX Researcher", company: "Hookstream", years: "2021 to now" }, { title: "Research Assistant", company: "Cascadia Design Lab", years: "2020 to 2021" }],
  }),
];

const match = (
  roleId: string,
  contactId: string,
  [role, seniority, domain]: [number, number, number],
  evidence: Record<string, string>,
  highlights: string[],
  summary: string,
  askAbout: string,
): NewMatch => {
  const criteria = { role, seniority, domain };
  return {
    roleId, contactId, criteria, highlights,
    score: overallScore(criteria),
    evidence: Object.entries(evidence).map(([requirement, detail]) => ({ requirement, detail })),
    explanation: { summary, askAbout },
  };
};

const PLATFORM = "platform-infra-engineer";
const DATA = "data-platform-engineer";
const CONSOLE = "console-engineer-full-stack";
const FDE = "forward-deployed-engineer";
const DESIGN = "enterprise-product-designer";

export const sampleMatches: NewMatch[] = [
  match(PLATFORM, "viktor-hale", [3.94, 3.7, 3.9],
    { "5+ yrs engineering": "12 yrs", "3+ yrs infra or backend": "12 yrs", Python: "8 yrs", Kubernetes: "7 yrs", "Multi-cloud": "AWS and GCP", "Developer-facing API": "Vector search API", "99.9% uptime": "99.95%", "Storage design": "Index storage layer", "Built with LLMs": "2 yrs" },
    ["Runs a vector search API serving 2 billion queries a month", "Moved inference across two clouds with no downtime", "Cut median latency from 80 ms to 22 ms"],
    "Viktor already runs a low-latency AI API across more than one cloud, which is the center of this job. Oakland makes working in the office easy.", "What would make Viktor leave a staff role at Vectorlane?"),
  match(PLATFORM, "priya-raman", [3.5, 3.9, 3.2],
    { "5+ yrs engineering": "9 yrs", "3+ yrs infra or backend": "9 yrs", Python: "6 yrs", Kubernetes: "4 yrs", "Developer-facing API": "Webhooks API", "99.9% uptime": "99.99%", "Storage design": "Event store" },
    ["Built a webhooks API used by 14,000 developers", "Designed an event store holding 6 TB"],
    "Priya has built and run a developer API with stricter uptime than this posting asks for, and lives in San Francisco. The resume doesn't show work with LLMs or a second cloud.", "Has Priya built anything with LLMs, at work or outside it?"),
  match(PLATFORM, "greg-hathaway", [3.1, 3.2, 2.3],
    { "5+ yrs engineering": "13 yrs", "3+ yrs infra or backend": "13 yrs", Python: "5 yrs", "Developer-facing API": "Payments API", "99.9% uptime": "99.98%", "Storage design": "Ledger database" },
    ["Runs a payments API serving 1.5 million users", "Rebuilt billing for usage-based pricing"],
    "Greg pairs a reliable public API with billing experience, which this posting also calls for. Kubernetes and LLM work are both missing.", "Would Greg move from Boulder to work on site?"),
  match(PLATFORM, "sofia-lindqvist", [2.9, 3.6, 1.6],
    { "5+ yrs engineering": "7 yrs", "3+ yrs infra or backend": "7 yrs", Python: "3 yrs", Kubernetes: "5 yrs", "Multi-cloud": "AWS and Azure", "99.9% uptime": "99.9%" },
    ["Kept a streaming platform up for 5 million live viewers", "Moved 70 services to Kubernetes"],
    "Sofia is strong on infrastructure at scale and has worked across two clouds. The profile shows internal platforms, with no public API.", "Has Sofia designed an API that outside developers use?"),
  match(PLATFORM, "aisha-bello", [2.2, 2.8, 3.8], {}, [],
    "Aisha is a reliability engineer at the same AI infrastructure company as Viktor. There is no detail on file about skills or past work.", "Could Aisha share a resume?"),
  match(PLATFORM, "tomas-figueroa", [2.1, 1.9, 1.3],
    { "3+ yrs infra or backend": "4 yrs", Python: "4 yrs", "Storage design": "Refill records" },
    ["Built the refill service used by 300,000 patients"],
    "Tomás has solid backend experience but is a year short of the posting's five. Nothing yet shows work at this scale.", "What is the busiest system Tomás has run?"),

  match(DATA, "noor-siddiqui", [3.85, 3.8, 2.5],
    { "Data engineering": "8 yrs", Kafka: "3 yrs", ClickHouse: "2 yrs", "Dagster or Airflow": "Airflow, 5 yrs", SQL: "8 yrs", "Data permissions": "Payment data", "BI support": "4 teams", "Internal tools": "Data catalog" },
    ["Runs pipelines that process 40 million payments a month", "Moved reporting to ClickHouse, 20 times faster", "Replaced 25 spreadsheets with tested models"],
    "Noor covers every requirement, including the less common ClickHouse and Kafka pairing, and lives in San Francisco. AI would be a new industry.", "What interests Noor about an AI lab?"),
  match(DATA, "arjun-mehta", [3.4, 3.6, 3.7],
    { "Data engineering": "4 yrs", Kafka: "4 yrs", ClickHouse: "4 yrs", SQL: "6 yrs", "Data permissions": "Customer data", "Internal tools": "Query console" },
    ["Runs a ClickHouse cluster taking 3 million events a second", "Built the query console 60 engineers use daily"],
    "Arjun has run ClickHouse and Kafka at large scale for a developer tools company. BI and scheduling tools don't appear on the resume.", "Has Arjun supported business teams, or only engineers?"),
  match(DATA, "laila-haddad", [2.4, 2.9, 1.5],
    { "Dagster or Airflow": "Airflow, 2 yrs", SQL: "5 yrs", "BI support": "Risk reporting" },
    ["Owns 140 models behind a bank's risk reports"],
    "Laila is strong on SQL and reporting. The infrastructure half of this role would be new.", "Has Laila run data infrastructure, and is a move to San Francisco possible?"),
  match(DATA, "sam-pruitt", [1.3, 1.7, 1.1], {}, [],
    "Sam is a data analyst in education software. There is no detail on file to show pipeline work.", "Is Sam already building pipelines outside the job title?"),

  match(CONSOLE, "wei-chen-lau", [3.92, 3.8, 3.9],
    { "2-7 yrs full-stack": "6 yrs", TypeScript: "6 yrs", "Next.js": "4 yrs", Python: "3 yrs", "Customer-facing product": "AI playground", "Billing or org management": "Teams and seats", "Built with LLMs": "3 yrs" },
    ["Built a prompt playground used by 90,000 developers", "Shipped team accounts and usage billing in 10 weeks"],
    "Wei-Chen has already shipped a playground, team accounts and billing at an AI tools company. It's close to this job description line by line.", "Does Wei-Chen want to own a console from an earlier stage?"),
  match(CONSOLE, "felix-brandt", [3.0, 3.5, 3.5],
    { "2-7 yrs full-stack": "5 yrs, mostly frontend", TypeScript: "5 yrs", "Next.js": "3 yrs", "Customer-facing product": "Monitoring console" },
    ["Rebuilt a monitoring console used by 4,000 companies", "Cut page load from 6 seconds to 1.4"],
    "Felix builds the console for a developer tools company, so the product side fits well. Backend work and Python aren't on the resume.", "How comfortable is Felix owning a feature through to the database?"),
  match(CONSOLE, "hannah-voss", [2.7, 3.3, 2.0],
    { "2-7 yrs full-stack": "4 yrs", TypeScript: "3 yrs", Python: "4 yrs", "Customer-facing product": "Accounting app", "Billing or org management": "Invoicing" },
    ["Shipped an invoicing product to 20,000 small businesses"],
    "Hannah works across the stack and knows billing well. Next.js and LLM work don't appear in the profile.", "Has Hannah used Next.js or built with LLMs on the side?"),

  match(FDE, "marcus-oyelaran", [3.8, 3.7, 3.9],
    { "Customer-facing technical role": "8 yrs", "Hands-on coding": "Python, TypeScript", "Rapid prototyping": "30+ customer pilots", "Technical demos": "Weekly", "Docs or cookbooks": "22 guides", "Built with LLMs": "3 yrs" },
    ["Took 30 customer pilots from idea to working prototype", "Wrote guides read by 50,000 developers"],
    "Marcus does this job today at an AI tools company and lives in San Francisco. Measuring model quality is the one area the resume doesn't cover.", "How does Marcus decide whether a customer's model is good enough?"),
  match(FDE, "elena-markovic", [3.2, 3.5, 2.8],
    { "Hands-on coding": "Python, 6 yrs", "Rapid prototyping": "Claims triage", "Model evaluation": "Precision and recall", "Built with LLMs": "3 yrs" },
    ["Built claims triage that sorts 12,000 cases a day", "Set the accuracy thresholds auditors signed off on"],
    "Elena knows how to put AI decisions into production and prove they work. The work so far has been with internal teams, not customers.", "Does Elena enjoy presenting to people outside the company?"),
  match(FDE, "omar-farouk", [2.7, 3.2, 3.3],
    { "Customer-facing technical role": "10 yrs", "Technical demos": "200+ a year", "Docs or cookbooks": "Setup guides" },
    ["Supported deals worth $9 million last year"],
    "Omar is an experienced technical seller at a developer tools company. The profile says little about writing code.", "When did Omar last ship code a customer used?"),

  match(DESIGN, "carmen-ibarra", [3.8, 3.2, 3.7],
    { "3+ yrs UX design": "9 yrs", "Complex SaaS": "6 yrs", "Developer tools": "Monitoring console", "Design systems": "120 components", "Web and visual design": "Marketing site", "Reads code": "Ships React changes" },
    ["Designed the permissions and billing screens 4,000 companies use", "Built a design system of 120 components"],
    "Carmen has designed permissions, usage and billing for a developer tool, all named in this posting. Carmen's title is a step more senior.", "How does Carmen use AI tools when prototyping?"),
  match(DESIGN, "jonah-whitlock", [2.8, 3.6, 2.2],
    { "3+ yrs UX design": "5 yrs", "Complex SaaS": "Help desk", "Design systems": "3 yrs", "AI tools": "Prototypes with AI" },
    ["Designed the ticket queue support agents use all day"],
    "Jonah designs busy business software and prototypes with AI tools. The portfolio has nothing made for developers.", "Would Jonah relocate, and has Jonah used an API console?"),
  match(DESIGN, "mei-tanaka", [1.8, 2.8, 3.2],
    { "Developer tools": "Research only" },
    ["Led 70 interviews with developers who use webhooks"],
    "Mei understands developers well from research. This role needs someone who also designs and ships the interface.", "Has Mei shipped interface design as well as research?"),
];
