import { type JevRole, noul } from "@/lib/jev";

export const consoleEngineer: JevRole = {
  id: "console-engineer-full-stack",
  skills: [
    {
      id: "llms", label: "Built with LLMs", mustHave: true,
      question: noul("building software that uses large language models"),
    },
    {
      id: "billing", label: "Billing or org management", mustHave: true,
      question: noul("building billing, or features for managing teams and accounts"),
    },
    { id: "typescript", label: "TypeScript", mustHave: false, question: noul("TypeScript used at work") },
    { id: "nextjs", label: "Next.js", mustHave: false, question: noul("Next.js used at work") },
    { id: "python", label: "Python", mustHave: false, question: noul("Python used at work") },
  ],
  depth: {
    label: "Customer-facing product",
    question: {
      type: "score",
      instructions: "What work on products that customers use does `resume` show?",
      criteria: [
        "No work on a user interface is mentioned",
        "Built marketing pages or tools for coworkers",
        "Added features or fixes to a product that customers use",
        "Owned a main part of a product that customers use",
        "Built and launched a new product that thousands of customers use",
      ],
    },
  },
  job: {
    kind: "a software engineering job that covers both frontend and backend",
    label: "Full-stack",
  },
  // The posting says about 2 to 7 years. Only the minimum is checked.
  minYears: [
    { label: "2-7 yrs full-stack", counts: "matching jobs", years: 2, mustHave: true },
  ],
  candidates: {
    "wei-chen-lau": {
      resume: {
        history: [
          {
            title: "Senior Full Stack Engineer", company: "Promptyard", from: 2023, to: null,
            details: [
              "Built and launched a prompt playground used by 90,000 developers",
              "Shipped team accounts and usage billing in 10 weeks",
              "Works in TypeScript and Next.js, with Python services behind them",
              "Added side-by-side comparison of large language models",
            ],
          },
          {
            title: "Full Stack Engineer", company: "Tutorbridge", from: 2020, to: 2023,
            details: ["Built lesson booking for students and tutors, from database to interface, in TypeScript"],
          },
        ],
      },
      claims: [
        "Wei-Chen has already shipped a playground, team accounts and billing at an AI tools company.",
        "It's close to this job description line by line.",
      ],
    },
    "felix-brandt": {
      resume: {
        history: [
          {
            title: "Frontend Engineer", company: "Tracegrid", from: 2022, to: null,
            details: [
              "Rebuilt the monitoring console 4,000 companies use, in TypeScript and Next.js",
              "Cut page load from 6 seconds to 1.4",
              "Adds small API endpoints when a screen needs one",
            ],
          },
          {
            title: "Web Developer", company: "Lanternfish Studio", from: 2021, to: 2022,
            details: ["Built marketing sites for clients in TypeScript"],
          },
        ],
      },
      claims: [
        "Felix builds the console for a developer tools company.",
        "Backend work and Python aren't on the resume.",
      ],
    },
    "hannah-voss": {
      resume: {
        history: [
          {
            title: "Product Engineer", company: "Tallyroom", from: 2024, to: null,
            details: [
              "Shipped an invoicing product to 20,000 small businesses",
              "Works from database to interface in Python and TypeScript",
              "Talks to accounting customers every week",
            ],
          },
          {
            title: "Software Engineer", company: "Bookstall", from: 2022, to: 2024,
            details: ["Built stock and checkout features for bookshops in Python"],
          },
        ],
      },
      claims: [
        "Hannah works across the stack and knows billing well.",
        "Next.js and LLM work don't appear in the profile.",
      ],
    },
  },
};
