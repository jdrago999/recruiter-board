import type { Contact, Employer, Match, Role } from "@/db/schema";
import { overallScore } from "@/lib/scoring";
import { profiles } from "./mock-profiles";

// Every company and person here is invented.

export const employers: Employer[] = [
  { id: "corvane-health", name: "Corvane Health", industry: "Healthcare software", location: "Denver, CO" },
  { id: "ledgerfold", name: "Ledgerfold", industry: "Payments", location: "New York, NY" },
  { id: "tallgrass-robotics", name: "Tallgrass Robotics", industry: "Warehouse robotics", location: "Kansas City, MO" },
];

export const roles: Role[] = [
  {
    id: "senior-backend-engineer",
    employerId: "corvane-health",
    title: "Senior Backend Engineer",
    team: "Scheduling",
    location: "Denver or remote (US)",
    postedOn: "2026-12-02",
    keywords: ["TypeScript", "Postgres", "Docker", "AWS", "FHIR", "HIPAA", "Mentoring"],
    description: `Corvane helps clinics fill canceled appointments before the slot goes to waste. You will own the services that decide which patient gets offered which opening, and when.

## What you'll do
- Design and run the TypeScript and Postgres services behind real-time scheduling
- Integrate with electronic health record systems over HL7 and FHIR
- Share an on-call rotation of six engineers
- Review designs, with regular mentoring for two mid-level engineers

## What we're looking for
- Five or more years building production backend systems
- Strong SQL and experience evolving a Postgres schema under load
- Docker services run on AWS for a million or more users
- Clear written communication

## Nice to have
- Experience with patient data and HIPAA controls`,
  },
  {
    id: "product-designer",
    employerId: "corvane-health",
    title: "Product Designer",
    team: "Clinic Experience",
    location: "Denver, CO",
    postedOn: "2026-12-09",
    keywords: ["Figma", "Component libraries", "User research", "Usability testing", "Data tables"],
    description: `Front-desk staff keep Corvane open all day, often while on the phone. You will make the busiest screens in the clinic calmer and faster.

## What you'll do
- Lead design for the front-desk schedule from user research to release
- Visit clinics monthly to watch the product in use
- Build on our component libraries with two frontend engineers

## What we're looking for
- Three or more years designing software for daily, heavy use
- A portfolio that shows how your work changed after usability testing
- Fluency in Figma
- Comfort with dense data tables, calendars and keyboard shortcuts`,
  },
  {
    id: "staff-platform-engineer",
    employerId: "ledgerfold",
    title: "Staff Platform Engineer",
    team: "Infrastructure",
    location: "New York or remote (US)",
    postedOn: "2026-11-18",
    keywords: ["Kubernetes", "Docker", "Terraform", "AWS", "CI/CD", "Incident response", "SOC 2"],
    description: `Ledgerfold moves payroll for 9,000 small businesses. A late deploy can mean a late paycheck, so our platform has to be dull in the best way.

## What you'll do
- Set the direction for our Kubernetes platform across three regions
- Rework CI/CD to cut deploy time from 40 minutes to under 10
- Lead incident response and follow their fixes through

## What we're looking for
- Eight or more years in infrastructure, platform or reliability work
- A record of leading projects that span several teams
- Deep knowledge of Kubernetes, Docker, Terraform and AWS

## Nice to have
- Experience in a PCI or SOC 2 environment`,
  },
  {
    id: "data-engineer",
    employerId: "ledgerfold",
    title: "Data Engineer",
    team: "Risk",
    location: "New York, NY",
    postedOn: "2026-12-11",
    keywords: ["Python", "SQL", "dbt", "Airflow", "Kafka", "Data quality"],
    description: `The risk team spots fraudulent payroll runs before money leaves. You will build the pipelines that feed those decisions.

## What you'll do
- Build streaming pipelines on Kafka and batch pipelines in Python and SQL
- Own the data quality checks for the fraud models
- Work with analysts to retire hand-maintained spreadsheets

## What we're looking for
- Three or more years in data engineering
- Experience with dbt and Airflow
- Care about lineage, tests and documentation`,
  },
  {
    id: "robotics-software-engineer",
    employerId: "tallgrass-robotics",
    title: "Robotics Software Engineer",
    team: "Navigation",
    location: "Kansas City, MO",
    postedOn: "2026-11-24",
    keywords: ["C++", "ROS 2", "Motion planning", "Simulation", "Perception", "Controls"],
    description: `Our robots share aisles with people and forklifts. You will work on how they plan a path, and what they do when the path is blocked.

## What you'll do
- Write motion planning and obstacle avoidance code in C++ and ROS 2
- Test in simulation, then on robots in our Kansas City lab
- Investigate navigation failures reported from customer sites

## What we're looking for
- Three or more years writing C++ for robots, vehicles or similar systems
- Solid grounding in planning, controls or perception
- Willingness to be on site four days a week`,
  },
  {
    id: "engineering-manager-fleet",
    employerId: "tallgrass-robotics",
    title: "Engineering Manager, Fleet Software",
    team: "Fleet",
    location: "Kansas City or remote (US)",
    postedOn: "2026-12-04",
    keywords: ["People management", "Hiring", "Distributed systems", "Roadmapping", "On-call"],
    description: `Fleet Software is the cloud side of Tallgrass: the service that assigns work to 1,200 robots across 31 warehouses.

## What you'll do
- Manage seven engineers across backend and frontend
- Lead roadmapping with product and customer operations
- Lead hiring for two engineers in the first half of 2027

## What we're looking for
- Two or more years of people management in software
- A background in backend or distributed systems
- Experience with on-call for services customers use around the clock`,
  },
  {
    id: "field-support-technician",
    employerId: "tallgrass-robotics",
    title: "Field Support Technician",
    team: "Customer Operations",
    location: "Reno, NV",
    postedOn: "2026-12-17",
    keywords: ["Field service", "Industrial maintenance", "Wiring diagrams"],
    description: `You will be the person our Nevada customers see when a robot stops working.

## What you'll do
- Diagnose and repair robots at four customer warehouses
- Train warehouse staff on safe daily operation
- Report recurring faults to the hardware team

## What we're looking for
- Two or more years in field service or industrial maintenance
- Comfort reading wiring diagrams
- A valid driver's license`,
  },
];

const contact = (
  id: string,
  firstName: string,
  lastName: string,
  position: string,
  company: string,
  connectedOn: string,
  email: string | null = null,
): Contact => ({
  id, firstName, lastName, position, company, connectedOn, email,
  profile: profiles[id] ?? null,
  linkedinUrl: `https://linkedin.example/in/${id}`,
});

export const contacts: Contact[] = [
  contact("priya-raman", "Priya", "Raman", "Senior Backend Engineer", "Medloom", "2023-04-12", "priya.raman@mail.example"),
  contact("marcus-oyelaran", "Marcus", "Oyelaran", "Senior Software Engineer, Integrations", "Chartwise Clinical", "2021-09-30"),
  contact("dana-kowalczyk", "Dana", "Kowalczyk", "Staff Software Engineer", "Harborview Claims", "2019-02-18"),
  contact("tomas-figueroa", "Tomás", "Figueroa", "Backend Engineer", "Pillbox Pharmacy", "2024-07-08"),
  contact("ingrid-solheim", "Ingrid", "Solheim", "Senior Backend Engineer", "Freightline Labs", "2022-11-03"),
  contact("wei-chen-lau", "Wei-Chen", "Lau", "Senior Full Stack Engineer", "Tutorbridge", "2020-06-21"),
  contact("aisha-bello", "Aisha", "Bello", "Software Engineer II", "Medloom", "2025-01-15"),
  contact("greg-hathaway", "Greg", "Hathaway", "Lead API Engineer", "Payquill", "2018-08-27"),
  contact("noor-siddiqui", "Noor", "Siddiqui", "Senior Data Engineer", "Payquill", "2022-03-14", "noor.s@mail.example"),
  contact("felix-brandt", "Felix", "Brandt", "Frontend Engineer", "Chartwise Clinical", "2023-10-02"),
  contact("carmen-ibarra", "Carmen", "Ibarra", "Senior Product Designer", "Chartwise Clinical", "2021-05-19", "carmen.ibarra@mail.example"),
  contact("jonah-whitlock", "Jonah", "Whitlock", "Product Designer", "Deskflow", "2024-02-26"),
  contact("mei-tanaka", "Mei", "Tanaka", "UX Researcher", "Medloom", "2022-08-09"),
  contact("ruth-adeyemi", "Ruth", "Adeyemi", "Principal Site Reliability Engineer", "Coppergate Bank", "2017-11-06"),
  contact("viktor-hale", "Viktor", "Hale", "Staff Infrastructure Engineer", "Payquill", "2020-01-23"),
  contact("sofia-lindqvist", "Sofia", "Lindqvist", "Senior Platform Engineer", "Streamyard Media", "2023-06-17"),
  contact("ben-okafor", "Ben", "Okafor", "DevOps Lead", "Harborview Claims", "2021-12-01"),
  contact("laila-haddad", "Laila", "Haddad", "Analytics Engineer", "Coppergate Bank", "2024-09-10"),
  contact("sam-pruitt", "Sam", "Pruitt", "Data Analyst", "Tutorbridge", "2025-03-28"),
  contact("elena-markovic", "Elena", "Marković", "Robotics Engineer, Motion Planning", "Palletworks", "2022-05-05"),
  contact("kofi-mensah", "Kofi", "Mensah", "Senior Autonomy Engineer", "Overland Drive", "2021-07-13", "kofi@mail.example"),
  contact("hannah-voss", "Hannah", "Voss", "Embedded Software Engineer", "Palletworks", "2023-12-11"),
  contact("ravi-deshpande", "Ravi", "Deshpande", "Perception Engineer", "Skyfield Drones", "2024-04-04"),
  contact("lucy-tremblay", "Lucy", "Tremblay", "Engineering Manager", "Palletworks", "2019-10-16"),
  contact("omar-farouk", "Omar", "Farouk", "Engineering Manager, Dispatch", "Freightline Labs", "2020-09-08"),
  contact("nina-castellanos", "Nina", "Castellanos", "Director of Engineering", "Overland Drive", "2018-03-29"),
];

let nextId = 1;
const match = (
  roleId: string,
  contactId: string,
  [role, seniority, domain]: [number, number, number],
  highlights: string[],
  summary: string,
  askAbout: string,
): Match => {
  const criteria = { role, seniority, domain };
  return {
    id: nextId++, roleId, contactId, criteria, highlights,
    score: overallScore(criteria),
    explanation: { summary, askAbout },
  };
};

const BACKEND = "senior-backend-engineer";
const DESIGN = "product-designer";
const PLATFORM = "staff-platform-engineer";
const DATA = "data-engineer";
const ROBOTICS = "robotics-software-engineer";
const MANAGER = "engineering-manager-fleet";

export const matches: Match[] = [
  match(BACKEND, "priya-raman", [3.92, 3.95, 3.86], ["Scaled appointment reminders to 4 million patients", "Moved a 2 TB Postgres database with no downtime", "Mentored three engineers, two since promoted"], "Priya covers every keyword in the posting and already does this job at another healthcare software company. The move would be lateral, so the pitch should rest on the scheduling problem.", "What would make a move at the same level worthwhile?"),
  match(BACKEND, "marcus-oyelaran", [3.41, 3.9, 3.94], ["Built FHIR connections to 60 hospital systems", "Runs an integration service handling 9 million messages a day"], "Marcus brings the deepest health record experience on this list. AWS is the one keyword the resume doesn't mention.", "Which cloud does Chartwise run on, and how hands-on is Marcus with it?"),
  match(BACKEND, "greg-hathaway", [3.36, 3.38, 1.92], ["Runs a payments API serving 1.5 million users", "Cut API response time from 900 ms to 120 ms", "Leads a team of five engineers"], "Greg has the scale and the backend depth, plus a home base in Boulder. Healthcare rules and record formats would be new.", "Would Greg give up a lead title for a senior role with mentoring?"),
  match(BACKEND, "dana-kowalczyk", [2.9, 2.7, 3.05], ["Designed a claims platform that serves 3 million members", "Set the review process used by four teams"], "Dana has run large systems under HIPAA for years. The background is mostly Java, and this role is a level below Dana's current title.", "Is Dana open to a senior title and to working in TypeScript?"),
  match(BACKEND, "ingrid-solheim", [3.7, 3.92, 1.04], ["Deploys 14 Docker services to production daily", "Scaled shipment tracking to 2 million users"], "Ingrid matches the core stack and level closely. Healthcare is the only gap, and the posting lists patient data experience as a nice-to-have.", "What draws Ingrid to healthcare, if anything?"),
  match(BACKEND, "tomas-figueroa", [3.1, 2.1, 3.42], ["Built the refill service used by 300,000 patients", "Handles prescription data under HIPAA"], "Tomás works with the right stack in a closely related industry. At four years, Tomás is just short of the five the posting asks for.", "Has Tomás led a project from design to release?"),
  match(BACKEND, "aisha-bello", [2.3, 1.86, 3.86], [], "Aisha is a mid-level engineer at a healthcare software company. The industry fits, but there is no detail yet on skills or past work.", "Is Aisha's work backend, and could Aisha share a resume?"),
  match(BACKEND, "wei-chen-lau", [2.6, 3.88, 0.95], ["Rebuilt a lesson platform used by 1 million students", "Splits time evenly between frontend and backend"], "Wei-Chen has long TypeScript experience and has worked at the right scale. The backend share of that work is smaller than this role needs.", "Does Wei-Chen want to focus on backend full time?"),
  match(BACKEND, "noor-siddiqui", [1.94, 3.8, 1.9], ["Runs pipelines that process 40 million payments a month"], "Noor knows Postgres, Docker and AWS from data work. Running real-time services in TypeScript would be a change.", "Has Noor built or operated customer-facing services?"),
  match(BACKEND, "felix-brandt", [1.05, 2.05, 3.9], [], "Felix works in clinical software, which is the main reason to consider the match. A frontend title is a long way from this role.", "Is Felix looking to move into backend work?"),

  match(DESIGN, "carmen-ibarra", [3.9, 3.2, 3.95], ["Redesigned a clinic schedule used by 12,000 staff", "Cut check-in from nine steps to four after testing"], "Carmen has already designed a clinic schedule, lives in Denver and covers every keyword. Carmen's title is a step more senior than the posting.", "Can the team offer a senior title or matching pay?"),
  match(DESIGN, "jonah-whitlock", [3.5, 3.9, 1.88], ["Designed the ticket queue support agents use all day", "Added keyboard shortcuts that sped up triage by 30%"], "Jonah designs dense software for all-day use, which is the heart of this job. The portfolio shows testing but no user research, and healthcare would be new.", "Has Jonah run research with users, or worked from others' findings?"),
  match(DESIGN, "mei-tanaka", [1.96, 2.9, 3.84], ["Led 80 interviews with nurses and front-desk staff"], "Mei knows clinic staff better than anyone else here. The role also needs someone to lead interface design, which the profile barely shows.", "Has Mei shipped interface design as well as research?"),

  match(PLATFORM, "viktor-hale", [3.86, 3.94, 3.92], ["Runs Kubernetes across three AWS regions", "Cut deploys from 35 minutes to 8", "Led the infrastructure side of a SOC 2 audit"], "Viktor has already done the two main projects in this posting at another payments company. This is the clearest first call on the list.", "What is left for Viktor to do at Payquill?"),
  match(PLATFORM, "ruth-adeyemi", [3.4, 3.1, 3.3], ["Ran incident response for systems with 6 million customers", "Moved 200 services into Docker"], "Ruth brings the longest reliability record here, built under a bank's controls. The resume doesn't mention AWS, and the posting is a level below Ruth's title.", "Has Ruth worked in a public cloud, or only the bank's own data centers?"),
  match(PLATFORM, "ben-okafor", [2.7, 2.95, 2.4], ["Built the CI/CD system used by 90 engineers"], "Ben is strong on delivery tooling, which suits the deploy-time project. Kubernetes is central to this role and missing from the profile.", "What does Harborview use to run its containers?"),
  match(PLATFORM, "sofia-lindqvist", [3.6, 2.15, 0.9], ["Kept a streaming platform up for 5 million live viewers", "Moved 70 services to Kubernetes"], "Sofia has nearly the whole stack at real scale, one level down. This would be a promotion into a more regulated setting.", "What is the largest project Sofia has led across teams?"),

  match(DATA, "noor-siddiqui", [3.88, 3.1, 3.95], ["Runs pipelines that process 40 million payments a month", "Built the Kafka feed behind a fraud model", "Replaced 25 spreadsheets with dbt models"], "Noor has built a fraud pipeline at a payments company and covers every keyword. Noor is more senior than the posting asks for.", "Is there room for a senior title on the risk team?"),
  match(DATA, "laila-haddad", [2.85, 3.4, 3.35], ["Owns 140 dbt models for a bank's risk reports", "Added tests that catch bad loads before analysts see them"], "Laila is strong on SQL, dbt and data quality in a related industry. Kafka is missing, so the streaming half of the role would be new.", "Has Laila worked with any streaming data?"),
  match(DATA, "sam-pruitt", [1.4, 1.9, 0.85], [], "Sam is a data analyst in education software. There is no detail on file to show pipeline work.", "Is Sam already building pipelines outside the job title?"),

  match(ROBOTICS, "elena-markovic", [3.95, 3.85, 3.96], ["Wrote the path planner running on 800 warehouse robots", "Cut blocked-aisle stops by 45%"], "Elena has solved this team's exact problem at another warehouse robotics company. Expect Elena to know the product and its competitors.", "Does Elena have a non-compete, and is moving to Kansas City workable?"),
  match(ROBOTICS, "kofi-mensah", [3.5, 3.1, 2.95], ["Shipped obstacle avoidance on 300 road vehicles", "Built a simulator that runs 10,000 scenarios a night"], "Kofi has deep C++ and planning experience around people and traffic. ROS 2 isn't mentioned, and Kofi is somewhat senior for the posting.", "Would Kofi work on site in Kansas City four days a week?"),
  match(ROBOTICS, "ravi-deshpande", [2.8, 3.7, 2.7], ["Built obstacle detection for a fleet of 150 drones"], "Ravi knows ROS 2 and sees obstacles well in software terms. The daily work here is planning a way around them, which the resume doesn't show.", "How much planning or controls work has Ravi done?"),
  match(ROBOTICS, "hannah-voss", [2.0, 3.6, 3.94], ["Wrote motor control firmware for 800 warehouse robots"], "Hannah lives in Kansas City and knows warehouse robots from the firmware up. Navigation sits a layer above that work.", "Has Hannah worked with the navigation team at Palletworks?"),

  match(MANAGER, "lucy-tremblay", [3.72, 3.95, 3.96], ["Manages eight engineers on cloud fleet software", "Hired six engineers in two years", "Runs a service coordinating 800 robots"], "Lucy manages the same kind of team at another warehouse robotics company and lives in Kansas City. It is hard to picture a closer match.", "Does Lucy have a non-compete with Palletworks?"),
  match(MANAGER, "omar-farouk", [3.5, 3.9, 2.95], ["Manages six engineers on a 24-hour dispatch service", "Scaled dispatch to 20,000 trucks"], "Omar's team assigns trucks to loads, a close cousin of assigning robots to tasks. The resume doesn't mention roadmap work.", "Who sets the roadmap for Omar's team today?"),
  match(MANAGER, "nina-castellanos", [2.7, 1.8, 2.7], [], "Nina directs engineering at an autonomous vehicle company, a broader job than this one. Nina may be more useful as a source of referrals.", "Who would Nina recommend for this role?"),
  match(MANAGER, "ben-okafor", [2.1, 2.6, 1.2], ["Manages three engineers and their on-call rotation"], "Ben has started managing people and knows on-call well. Product engineering management would be a shift.", "Does Ben want to move away from infrastructure?"),
];
