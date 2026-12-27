import { type JevRole, noul } from "@/lib/jev";

export const dataPlatform: JevRole = {
  id: "data-platform-engineer",
  skills: [
    { id: "kafka", label: "Kafka", mustHave: true, question: noul("Kafka used at work") },
    { id: "clickhouse", label: "ClickHouse", mustHave: true, question: noul("ClickHouse used at work") },
    {
      id: "orchestrator", label: "Dagster or Airflow", mustHave: true,
      question: noul("a data orchestrator, such as Dagster or Airflow, used at work"),
    },
    { id: "sql", label: "SQL", mustHave: true, question: noul("SQL used at work") },
    {
      id: "permissions", label: "Data permissions", mustHave: true,
      question: noul("managing which people or teams can access data"),
    },
    {
      id: "bi", label: "BI support", mustHave: true,
      question: noul("supporting the reports or dashboards that business teams use"),
    },
    {
      id: "internal_tools", label: "Internal tools", mustHave: false,
      question: noul("building tools that coworkers use"),
    },
  ],
  depth: {
    label: "Data engineering",
    question: {
      type: "score",
      instructions: "What data engineering work does `resume` show?",
      criteria: [
        "No data work is mentioned",
        "Wrote queries or reports on data that others prepared",
        "Built data models or transformations for reporting",
        "Built and ran data pipelines that several teams rely on",
        "Designed and ran data infrastructure handling millions of events or records",
      ],
    },
  },
  job: {
    kind: "a data engineering or data infrastructure job",
    label: "Data engineering",
  },
  minYears: [],
  candidates: {
    "noor-siddiqui": {
      resume: {
        history: [
          {
            title: "Senior Data Engineer", company: "Payquill", from: 2021, to: null,
            details: [
              "Runs Kafka and Airflow pipelines that process 40 million payments a month",
              "Moved reporting to ClickHouse, making it 20 times faster",
              "Sets who can see payment data, table by table",
              "Supports reporting for 4 business teams",
              "Built a data catalog the whole company searches",
            ],
          },
          {
            title: "Data Engineer", company: "Shelfcount", from: 2018, to: 2021,
            details: ["Replaced 25 spreadsheets with tested SQL models"],
          },
        ],
      },
      claims: [
        "Noor covers every requirement, including the less common ClickHouse and Kafka pairing.",
        "AI would be a new industry.",
      ],
    },
    "arjun-mehta": {
      resume: {
        history: [
          {
            title: "Data Infrastructure Engineer", company: "Tracegrid", from: 2022, to: null,
            details: [
              "Runs a ClickHouse cluster taking 3 million events a second from Kafka",
              "Built the SQL query console 60 engineers use daily",
              "Controls which engineers can query customer data",
              "Works on a monitoring product for software teams",
            ],
          },
          {
            title: "Software Engineer", company: "Nordvik Maps", from: 2020, to: 2022,
            details: ["Built map search features backed by a SQL database"],
          },
        ],
      },
      claims: [
        "Arjun has run ClickHouse and Kafka at large scale for a developer tools company.",
        "BI and scheduling tools don't appear on the resume.",
      ],
    },
    "laila-haddad": {
      resume: {
        history: [
          {
            title: "Analytics Engineer", company: "Coppergate Bank", from: 2023, to: null,
            details: [
              "Owns 140 SQL models behind the bank's risk reports",
              "Schedules nightly model runs in Airflow",
            ],
          },
          {
            title: "BI Analyst", company: "Shelfcount", from: 2021, to: 2023,
            details: ["Built stock and sales dashboards for store managers"],
          },
        ],
      },
      claims: [
        "Laila is strong on SQL and reporting.",
        "The infrastructure half of this role would be new.",
      ],
    },
  },
};
