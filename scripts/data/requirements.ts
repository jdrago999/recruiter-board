/**
 * Short, checkable requirements drawn from each job description, keyed by role
 * id. Written by hand for now; Claude's API can generate these later.
 */
export const requirements: Record<string, string[]> = {
  "platform-infra-engineer": ["5+ yrs engineering", "3+ yrs infra or backend", "Python", "Kubernetes", "Multi-cloud", "Developer-facing API", "99.9% uptime", "Storage design", "Built with LLMs"],
  "model-capabilities-engineer": ["Python", "TypeScript", "Built with LLMs", "Evaluation tooling", "Dataset building", "Data analysis", "Internal UIs"],
  "data-demons": ["Python", "TypeScript", "Built with LLMs", "Evaluation tooling", "Dataset building", "Data analysis", "Internal UIs"],
  "data-platform-engineer": ["Data engineering", "Kafka", "ClickHouse", "Dagster or Airflow", "SQL", "Data permissions", "BI support", "Internal tools"],
  "console-engineer-full-stack": ["2-7 yrs full-stack", "TypeScript", "Next.js", "Python", "Customer-facing product", "Billing or org management", "Built with LLMs"],
  "software-engineer-generalist": ["5+ yrs experience", "End-to-end ownership", "Deep in one domain", "Follows AI closely"],
  "forward-deployed-engineer": ["Customer-facing technical role", "Hands-on coding", "Rapid prototyping", "Model evaluation", "Technical demos", "Docs or cookbooks", "Built with LLMs"],
  "founding-product-manager": ["5+ yrs product management", "0 to 1 product", "Developer product", "Enterprise customers", "Works closely with engineers"],
  "enterprise-product-designer": ["3+ yrs UX design", "Complex SaaS", "Developer tools", "Design systems", "Web and visual design", "Reads code", "AI tools"],
  "visual-designer": ["3+ yrs design", "Framer", "Brand identity", "Marketing website", "Motion or video", "Event or merch design"],
  "developer-advocate": ["3+ yrs engineering or advocacy", "Conference talks", "Demos built solo", "Community events", "Developer following", "Audio or video content"],
  "developer-educator": ["3+ yrs engineering or tech writing", "Published tutorials", "API docs", "Curriculum design", "Docs for AI agents", "Judges AI-written code"],
  "gtm-generalist": ["Sales", "Customer support", "Sales process automation", "Playbook building", "Startup or founder experience"],
  "founding-account-executive": ["4+ yrs closing", "Sold to developers", "Procurement and security review", "Sales playbooks", "Startup experience", "Account growth"],
  recruiter: ["5+ yrs full-cycle", "Technical hiring", "Scaled a startup team", "Sourcing strategy", "Hiring metrics", "Executive partnership"],
  "founding-legal": ["6-8 yrs legal", "In-house at a startup", "Commercial contracts", "Privacy", "Product counseling", "Scaled legal operations", "US bar admission"],
  "operations-generalist": ["Startup operations", "Vendor negotiation", "Financial forecasting", "People operations", "Workflow automation"],
  generalist: ["5+ yrs experience", "End-to-end ownership", "Deep in one domain", "Follows AI closely"],
};
