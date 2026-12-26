/** Each list runs from most to least important. */
type Requirements = { mustHave: string[]; niceToHave: string[] };

/**
 * Short, checkable requirements drawn from each job description, keyed by role
 * id. Written by hand for now; Claude's API can generate these later.
 *
 * Must-haves are what the posting asks for, plus the main duties. Nice-to-haves
 * are what it hopes for, calls a plus, or only lists as part of the stack.
 */
export const requirements: Record<string, Requirements> = {
  "platform-infra-engineer": {
    mustHave: ["Storage design", "Multi-cloud"],
    niceToHave: ["3+ yrs infra or backend", "5+ yrs engineering", "99.9% uptime", "Developer-facing API", "Built with LLMs", "Python", "Kubernetes"],
  },
  "model-capabilities-engineer": {
    mustHave: ["Built with LLMs", "Evaluation tooling", "Dataset building", "Internal UIs", "Data analysis"],
    niceToHave: ["Python", "TypeScript"],
  },
  "data-demons": {
    mustHave: ["Built with LLMs", "Evaluation tooling", "Dataset building", "Internal UIs", "Data analysis"],
    niceToHave: ["Python", "TypeScript"],
  },
  "data-platform-engineer": {
    mustHave: ["Data engineering", "Kafka", "ClickHouse", "Dagster or Airflow", "SQL", "Data permissions", "BI support"],
    niceToHave: ["Internal tools"],
  },
  "console-engineer-full-stack": {
    mustHave: ["2-7 yrs full-stack", "Customer-facing product", "Built with LLMs", "Billing or org management"],
    niceToHave: ["TypeScript", "Next.js", "Python"],
  },
  "software-engineer-generalist": {
    mustHave: ["Deep in one domain", "End-to-end ownership", "Follows AI closely", "5+ yrs experience"],
    niceToHave: [],
  },
  "forward-deployed-engineer": {
    mustHave: ["Customer-facing technical role", "Hands-on coding", "Rapid prototyping", "Model evaluation", "Technical demos", "Docs or cookbooks"],
    niceToHave: ["Built with LLMs"],
  },
  "founding-product-manager": {
    mustHave: ["0 to 1 product", "Enterprise customers", "Works closely with engineers"],
    niceToHave: ["Developer product", "5+ yrs product management"],
  },
  "enterprise-product-designer": {
    mustHave: ["3+ yrs UX design", "Complex SaaS", "Web and visual design", "Developer tools", "AI tools", "Reads code", "Design systems"],
    niceToHave: [],
  },
  "visual-designer": {
    mustHave: ["3+ yrs design", "Framer", "Brand identity", "Marketing website"],
    niceToHave: ["Motion or video", "Event or merch design"],
  },
  "developer-advocate": {
    mustHave: ["Conference talks", "Demos built solo", "3+ yrs engineering or advocacy", "Community events"],
    niceToHave: ["Developer following", "Audio or video content"],
  },
  "developer-educator": {
    mustHave: ["Judges AI-written code", "Published tutorials", "API docs", "3+ yrs engineering or tech writing", "Docs for AI agents", "Curriculum design"],
    niceToHave: [],
  },
  "gtm-generalist": {
    mustHave: ["Sales", "Customer support", "Playbook building", "Sales process automation"],
    niceToHave: ["Startup or founder experience"],
  },
  "founding-account-executive": {
    mustHave: ["4+ yrs closing", "Sold to developers", "Procurement and security review", "Startup experience", "Sales playbooks", "Account growth"],
    niceToHave: [],
  },
  recruiter: {
    mustHave: ["5+ yrs full-cycle", "Technical hiring", "Scaled a startup team", "Sourcing strategy", "Hiring metrics", "Executive partnership"],
    niceToHave: [],
  },
  "founding-legal": {
    mustHave: ["6-8 yrs legal", "US bar admission", "Commercial contracts", "In-house at a startup", "Privacy", "Product counseling", "Scaled legal operations"],
    niceToHave: [],
  },
  "operations-generalist": {
    mustHave: ["Startup operations", "Vendor negotiation", "Financial forecasting", "People operations", "Workflow automation"],
    niceToHave: [],
  },
  generalist: {
    mustHave: ["Deep in one domain", "End-to-end ownership", "Follows AI closely", "5+ yrs experience"],
    niceToHave: [],
  },
};
