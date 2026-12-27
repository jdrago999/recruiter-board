import { type JevRole, noul } from "@/lib/jev";

export const productDesigner: JevRole = {
  id: "enterprise-product-designer",
  skills: [
    {
      id: "visual", label: "Web and visual design", mustHave: true,
      question: noul("web or visual design, such as a marketing site or brand"),
    },
    {
      id: "developer_tools", label: "Developer tools", mustHave: true,
      question: noul("designing a product that software developers use"),
    },
    {
      id: "ai_tools", label: "AI tools", mustHave: true,
      question: noul("using AI tools to design or prototype"),
    },
    {
      id: "code", label: "Reads code", mustHave: true,
      question: noul("reading or changing code"),
    },
    {
      id: "design_systems", label: "Design systems", mustHave: true,
      question: noul("building or maintaining a design system"),
    },
  ],
  depth: {
    label: "Complex SaaS",
    question: {
      type: "score",
      instructions: "What software interface design does `resume` show?",
      criteria: [
        "No interface design is mentioned",
        "Designed marketing sites or simple pages",
        "Designed a consumer app or online shop",
        "Designed software that people use to do their jobs",
        "Designed admin features for companies, such as permissions or billing",
      ],
    },
  },
  job: {
    kind: "a job designing user interfaces, rather than only researching users",
    label: "UX or product design",
  },
  minYears: [
    { label: "3+ yrs UX design", counts: "matching jobs", years: 3, mustHave: true },
  ],
  candidates: {
    "carmen-ibarra": {
      resume: {
        history: [
          {
            title: "Senior Product Designer", company: "Tracegrid", from: 2020, to: null,
            details: [
              "Designed the permissions and billing screens 4,000 companies use in a monitoring console for developers",
              "Built a design system of 120 components",
              "Redesigned the marketing site",
              "Ships small React changes to production",
            ],
          },
          {
            title: "Product Designer", company: "Bookstall", from: 2017, to: 2020,
            details: ["Designed the ordering screens bookshop staff use"],
          },
        ],
      },
      claims: [
        "Carmen has designed permissions, usage and billing for a developer tool.",
        "Carmen's title is a step more senior.",
      ],
    },
    "jonah-whitlock": {
      resume: {
        history: [
          {
            title: "Product Designer", company: "Deskflow", from: 2023, to: null,
            details: [
              "Designed the help desk ticket queue support agents use all day",
              "Maintains the design system",
              "Builds clickable prototypes with AI tools before writing a spec",
            ],
          },
          {
            title: "UI Designer", company: "Lanternfish Studio", from: 2021, to: 2023,
            details: ["Designed screens for clients' websites and apps"],
          },
        ],
      },
      claims: [
        "Jonah designs busy business software and prototypes with AI tools.",
        "The portfolio has nothing made for developers.",
      ],
    },
    "mei-tanaka": {
      resume: {
        history: [
          {
            title: "UX Researcher", company: "Hookstream", from: 2021, to: null,
            details: [
              "Led 70 interviews with developers who use webhooks",
              "Turns findings into sketches that product designers build on",
              "Tests new screens with developers before launch",
            ],
          },
          {
            title: "Research Assistant", company: "Cascadia Design Lab", from: 2020, to: 2021,
            details: ["Ran usability studies and wrote up the results"],
          },
        ],
      },
      claims: [
        "Mei understands developers well from research.",
        "This role needs someone who also designs and ships the interface.",
      ],
    },
  },
};
