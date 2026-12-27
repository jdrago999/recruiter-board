import { type JevRole, noul } from "@/lib/jev";

export const forwardDeployed: JevRole = {
  id: "forward-deployed-engineer",
  skills: [
    {
      id: "customer_facing", label: "Customer-facing technical role", mustHave: true,
      question: noul("a technical job spent working directly with customers"),
    },
    {
      id: "coding", label: "Hands-on coding", mustHave: true,
      question: noul("writing code as a regular part of a job"),
    },
    {
      id: "prototyping", label: "Rapid prototyping", mustHave: true,
      question: noul("turning ideas into working prototypes"),
    },
    {
      id: "demos", label: "Technical demos", mustHave: true,
      question: noul("giving technical demos to customers or an audience"),
    },
    {
      id: "docs", label: "Docs or cookbooks", mustHave: true,
      question: noul("writing guides, documentation or example code for customers or developers"),
    },
    {
      id: "llms", label: "Built with LLMs", mustHave: false,
      question: noul("building software that uses large language models"),
    },
  ],
  depth: {
    label: "Model evaluation",
    question: {
      type: "score",
      instructions: "What work measuring the quality of AI models does `resume` show?",
      criteria: [
        "No work with AI models is mentioned",
        "Used AI models, with no mention of measuring their quality",
        "Tested an AI model's answers by hand or on a few examples",
        "Measured an AI model on a dataset, with figures such as precision and recall",
        "Set the accuracy an AI model had to reach before it was used in production",
      ],
    },
  },
  job: {
    kind: "a technical job that involves working directly with customers",
    label: "Customer-facing technical",
  },
  minYears: [],
  candidates: {
    "marcus-oyelaran": {
      resume: {
        history: [
          {
            title: "Solutions Engineer", company: "Promptyard", from: 2023, to: null,
            details: [
              "Took 30 customer pilots from idea to working prototype with large language models",
              "Gives a technical demo to customers every week",
              "Wrote 22 guides read by 50,000 developers",
              "Works in Python and TypeScript on a platform for building AI products",
            ],
          },
          {
            title: "Integrations Engineer", company: "Labrelay", from: 2018, to: 2023,
            details: ["Connected customers' lab systems to the product in Python"],
          },
        ],
      },
      claims: [
        "Marcus does this job today at an AI tools company.",
        "Measuring model quality is the one area the resume doesn't cover.",
      ],
    },
    "elena-markovic": {
      resume: {
        history: [
          {
            title: "Applied AI Engineer", company: "Harborview Claims", from: 2023, to: null,
            details: [
              "Built claims triage with a large language model that sorts 12,000 cases a day",
              "Went from first prototype to production in Python",
              "Measured precision and recall, and set the accuracy thresholds auditors signed off on",
              "Presents results to the claims and audit teams",
            ],
          },
          {
            title: "Machine Learning Engineer", company: "Orchard Optics", from: 2020, to: 2023,
            details: ["Trained image models in Python that spot faults in lenses"],
          },
        ],
      },
      claims: [
        "Elena knows how to put AI decisions into production and prove they work.",
        "The work so far has been with internal teams, not customers.",
      ],
    },
    "omar-farouk": {
      resume: {
        history: [
          {
            title: "Sales Engineer", company: "Tracegrid", from: 2020, to: null,
            details: [
              "Gives more than 200 technical demos of a monitoring product a year",
              "Supported deals worth $9 million last year",
              "Sets up trial accounts to match each customer's systems",
              "Wrote setup guides for new customers",
            ],
          },
          {
            title: "Support Engineer", company: "Freightline Labs", from: 2016, to: 2020,
            details: ["Solved technical problems for customers by phone and email"],
          },
        ],
      },
      claims: [
        "Omar is an experienced technical seller at a developer tools company.",
        "The profile says little about writing code.",
      ],
    },
  },
};
