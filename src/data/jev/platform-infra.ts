import type { Answers, Resume } from "@/lib/jev";
import recorded from "./platform-infra-answers.json";

// The Jev X-ray's data for one role. Every person, company and resume here is
// invented and matches scripts/data/sample-candidates.ts.

export const JEV_ROLE_ID = "platform-infra-engineer";

/** The year that current jobs are counted up to. */
export const AS_OF_YEAR = 2026;

/** Candidates with no entry have no resume on file. */
export const resumes: Record<string, Resume> = {
  "viktor-hale": {
    history: [
      {
        title: "Staff Infrastructure Engineer", company: "Vectorlane", from: 2021, to: null,
        details: [
          "Runs a vector search API that AI developers use for 2 billion queries a month",
          "Moved model inference across AWS and GCP with no downtime",
          "Designed the index storage layer behind every search",
          "Holds 99.95% uptime; cut median latency from 80 ms to 22 ms",
          "Works in Python on Kubernetes",
        ],
      },
      {
        title: "Senior Backend Engineer", company: "Parcelwise", from: 2014, to: 2021,
        details: ["Built parcel tracking services in Python", "Led the move to Kubernetes"],
      },
    ],
  },
  "priya-raman": {
    history: [
      {
        title: "Senior Backend Engineer", company: "Hookstream", from: 2021, to: null,
        details: [
          "Built a webhooks API used by 14,000 developers",
          "Designed an event store holding 6 TB that every product team writes to",
          "Keeps delivery at 99.99% uptime on AWS",
          "Works in Python on Kubernetes",
        ],
      },
      {
        title: "Backend Engineer", company: "Medloom", from: 2017, to: 2021,
        details: ["Built appointment booking services in Python"],
      },
    ],
  },
  "greg-hathaway": {
    history: [
      {
        title: "Lead API Engineer", company: "Payquill", from: 2017, to: null,
        details: [
          "Runs a public payments API serving 1.5 million users at 99.98% uptime",
          "Designed the ledger database that billing and reporting read from",
          "Rebuilt billing for usage-based pricing in Python",
          "Moved services from virtual machines to containers",
        ],
      },
      {
        title: "Backend Engineer", company: "Tallyroom", from: 2013, to: 2017,
        details: ["Built invoicing features for an accounting app"],
      },
    ],
  },
  "sofia-lindqvist": {
    history: [
      {
        title: "Senior Platform Engineer", company: "Streamyard Media", from: 2022, to: null,
        details: [
          "Kept a video streaming platform up for 5 million live viewers at 99.9% uptime",
          "Moved 70 services to Kubernetes across AWS and Azure",
          "Built deployment tools in Python that internal teams use",
          "Set up backups and failover for the platform's databases",
        ],
      },
      {
        title: "Platform Engineer", company: "Nordvik Maps", from: 2019, to: 2022,
        details: ["Ran build and release systems for 40 engineers"],
      },
    ],
  },
  "tomas-figueroa": {
    history: [
      {
        title: "Backend Engineer", company: "Pillbox Pharmacy", from: 2024, to: null,
        details: [
          "Built the refill service used by 300,000 patients, in Python",
          "Designed the refill records and their history",
        ],
      },
      {
        title: "Junior Developer", company: "Bright Aisle", from: 2022, to: 2024,
        details: ["Fixed bugs and added features to an online shop in Python"],
      },
    ],
  },
};

/** Statements from each written summary, for Jev to check. */
export const claims: Record<string, string[]> = {
  "viktor-hale": [
    "Viktor already runs a low-latency AI API across more than one cloud.",
    "Oakland makes working in the office easy.",
  ],
  "priya-raman": [
    "Priya has built and run a developer API with stricter uptime than this posting asks for.",
    "The resume doesn't show work with LLMs or a second cloud.",
  ],
  "greg-hathaway": [
    "Greg pairs a reliable public API with billing experience.",
    "Kubernetes and LLM work are both missing.",
  ],
  "sofia-lindqvist": [
    "Sofia is strong on infrastructure at scale and has worked across two clouds.",
    "The profile shows internal platforms, with no public API.",
  ],
  "tomas-figueroa": [
    "Tomás has solid backend experience but is a year short of the posting's five.",
    "Nothing yet shows work at this scale.",
  ],
};

/** The Jev version that answered, or null while answers are written by hand. */
export const answeredBy: string | null = recorded.model;
export const answers: Record<string, Answers> = recorded.answers;
