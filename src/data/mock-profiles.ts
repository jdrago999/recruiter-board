import type { Profile } from "@/lib/profile";

// Invented profiles, keyed by contact id. Contacts missing here have only
// their LinkedIn export row on file.

export const profiles: Record<string, Profile> = {
  "priya-raman": {
    location: "Denver, CO", yearsExperience: 9, sources: ["Resume", "Recruiter notes"],
    skills: { TypeScript: 7, Postgres: 8, Docker: 6, AWS: 6, FHIR: 3, HIPAA: 4, Mentoring: 3 },
    history: [
      { title: "Senior Backend Engineer", company: "Medloom", years: "2021 to now" },
      { title: "Backend Engineer", company: "Parcelwise", years: "2017 to 2021" },
    ],
  },
  "marcus-oyelaran": {
    location: "Austin, TX", yearsExperience: 11, sources: ["Resume"],
    skills: { TypeScript: 4, Postgres: 5, Docker: 5, FHIR: 6, HIPAA: 7, Mentoring: 2 },
    history: [
      { title: "Senior Software Engineer, Integrations", company: "Chartwise Clinical", years: "2019 to now" },
      { title: "Software Engineer", company: "Labrelay", years: "2015 to 2019" },
    ],
  },
  "dana-kowalczyk": {
    location: "Chicago, IL", yearsExperience: 14, sources: ["LinkedIn profile PDF"],
    skills: { Postgres: 9, Docker: 6, AWS: 7, HIPAA: 5, Mentoring: 8 },
    history: [
      { title: "Staff Software Engineer", company: "Harborview Claims", years: "2018 to now" },
      { title: "Senior Java Engineer", company: "Midland Mutual", years: "2012 to 2018" },
    ],
  },
  "tomas-figueroa": {
    location: "Phoenix, AZ", yearsExperience: 4, sources: ["Resume"],
    skills: { TypeScript: 4, Postgres: 4, Docker: 3, AWS: 2, HIPAA: 3 },
    history: [
      { title: "Backend Engineer", company: "Pillbox Pharmacy", years: "2024 to now" },
      { title: "Junior Developer", company: "Bright Aisle", years: "2022 to 2024" },
    ],
  },
  "ingrid-solheim": {
    location: "Minneapolis, MN", yearsExperience: 8, sources: ["Resume", "Recruiter notes"],
    skills: { TypeScript: 6, Postgres: 7, Docker: 7, AWS: 5, Mentoring: 2 },
    history: [
      { title: "Senior Backend Engineer", company: "Freightline Labs", years: "2020 to now" },
      { title: "Software Engineer", company: "Nordvik Maps", years: "2018 to 2020" },
    ],
  },
  "wei-chen-lau": {
    location: "Seattle, WA", yearsExperience: 8, sources: ["LinkedIn profile PDF"],
    skills: { TypeScript: 8, Postgres: 4, Docker: 3, AWS: 3 },
    history: [
      { title: "Senior Full Stack Engineer", company: "Tutorbridge", years: "2019 to now" },
      { title: "Web Developer", company: "Lanternfish Studio", years: "2018 to 2019" },
    ],
  },
  "greg-hathaway": {
    location: "Boulder, CO", yearsExperience: 13, sources: ["Resume"],
    skills: { TypeScript: 6, Postgres: 10, Docker: 8, AWS: 8, Mentoring: 6 },
    history: [
      { title: "Lead API Engineer", company: "Payquill", years: "2017 to now" },
      { title: "Backend Engineer", company: "Tallyroom", years: "2013 to 2017" },
    ],
  },
  "noor-siddiqui": {
    location: "Brooklyn, NY", yearsExperience: 8, sources: ["Resume", "Recruiter notes"],
    skills: { Python: 8, SQL: 8, dbt: 4, Airflow: 5, Kafka: 3, "Data quality": 5, Postgres: 6, Docker: 4, AWS: 5 },
    history: [
      { title: "Senior Data Engineer", company: "Payquill", years: "2021 to now" },
      { title: "Data Engineer", company: "Shelfcount", years: "2018 to 2021" },
    ],
  },
  "carmen-ibarra": {
    location: "Denver, CO", yearsExperience: 9, sources: ["Portfolio", "Resume"],
    skills: { Figma: 7, "Component libraries": 5, "User research": 6, "Usability testing": 8, "Data tables": 5 },
    history: [
      { title: "Senior Product Designer", company: "Chartwise Clinical", years: "2020 to now" },
      { title: "Product Designer", company: "Bookstall", years: "2017 to 2020" },
    ],
  },
  "jonah-whitlock": {
    location: "Salt Lake City, UT", yearsExperience: 5, sources: ["Portfolio"],
    skills: { Figma: 5, "Component libraries": 3, "Usability testing": 3, "Data tables": 4 },
    history: [
      { title: "Product Designer", company: "Deskflow", years: "2023 to now" },
      { title: "UI Designer", company: "Lanternfish Studio", years: "2021 to 2023" },
    ],
  },
  "mei-tanaka": {
    location: "Portland, OR", yearsExperience: 6, sources: ["LinkedIn profile PDF"],
    skills: { "User research": 6, "Usability testing": 6, Figma: 2 },
    history: [
      { title: "UX Researcher", company: "Medloom", years: "2021 to now" },
      { title: "Research Assistant", company: "Cascadia Design Lab", years: "2020 to 2021" },
    ],
  },
  "ruth-adeyemi": {
    location: "Jersey City, NJ", yearsExperience: 16, sources: ["Resume"],
    skills: { Kubernetes: 6, Docker: 8, Terraform: 5, "CI/CD": 9, "Incident response": 12, "SOC 2": 7 },
    history: [
      { title: "Principal Site Reliability Engineer", company: "Coppergate Bank", years: "2016 to now" },
      { title: "Systems Engineer", company: "Midland Mutual", years: "2010 to 2016" },
    ],
  },
  "viktor-hale": {
    location: "New York, NY", yearsExperience: 12, sources: ["Resume", "Recruiter notes"],
    skills: { Kubernetes: 7, Docker: 9, Terraform: 7, AWS: 10, "CI/CD": 8, "Incident response": 6, "SOC 2": 4 },
    history: [
      { title: "Staff Infrastructure Engineer", company: "Payquill", years: "2019 to now" },
      { title: "Senior DevOps Engineer", company: "Parcelwise", years: "2014 to 2019" },
    ],
  },
  "sofia-lindqvist": {
    location: "Atlanta, GA", yearsExperience: 7, sources: ["Resume"],
    skills: { Kubernetes: 5, Docker: 6, Terraform: 5, AWS: 6, "CI/CD": 5, "Incident response": 3 },
    history: [
      { title: "Senior Platform Engineer", company: "Streamyard Media", years: "2022 to now" },
      { title: "Platform Engineer", company: "Nordvik Maps", years: "2019 to 2022" },
    ],
  },
  "ben-okafor": {
    location: "Hartford, CT", yearsExperience: 10, sources: ["LinkedIn profile PDF"],
    skills: { Docker: 7, Terraform: 4, AWS: 6, "CI/CD": 8, "Incident response": 5, "People management": 2, "On-call": 5 },
    history: [
      { title: "DevOps Lead", company: "Harborview Claims", years: "2020 to now" },
      { title: "Build Engineer", company: "Tallyroom", years: "2016 to 2020" },
    ],
  },
  "laila-haddad": {
    location: "New York, NY", yearsExperience: 5, sources: ["Resume"],
    skills: { SQL: 5, dbt: 4, Airflow: 2, "Data quality": 3, Python: 2 },
    history: [
      { title: "Analytics Engineer", company: "Coppergate Bank", years: "2023 to now" },
      { title: "BI Analyst", company: "Shelfcount", years: "2021 to 2023" },
    ],
  },
  "elena-markovic": {
    location: "St. Louis, MO", yearsExperience: 7, sources: ["Resume", "Recruiter notes"],
    skills: { "C++": 7, "ROS 2": 4, "Motion planning": 6, Simulation: 5, Controls: 3 },
    history: [
      { title: "Robotics Engineer, Motion Planning", company: "Palletworks", years: "2021 to now" },
      { title: "Robotics Engineer", company: "Armature Lab", years: "2019 to 2021" },
    ],
  },
  "kofi-mensah": {
    location: "Pittsburgh, PA", yearsExperience: 9, sources: ["Resume"],
    skills: { "C++": 9, "Motion planning": 5, Simulation: 6, Perception: 3, Controls: 4 },
    history: [
      { title: "Senior Autonomy Engineer", company: "Overland Drive", years: "2020 to now" },
      { title: "Controls Engineer", company: "Keel Marine", years: "2017 to 2020" },
    ],
  },
  "hannah-voss": {
    location: "Kansas City, MO", yearsExperience: 5, sources: ["LinkedIn profile PDF"],
    skills: { "C++": 5, Controls: 3 },
    history: [
      { title: "Embedded Software Engineer", company: "Palletworks", years: "2023 to now" },
      { title: "Firmware Engineer", company: "Voltmeadow", years: "2021 to 2023" },
    ],
  },
  "ravi-deshpande": {
    location: "San Diego, CA", yearsExperience: 6, sources: ["Resume"],
    skills: { "C++": 5, "ROS 2": 3, Perception: 6, Simulation: 3 },
    history: [
      { title: "Perception Engineer", company: "Skyfield Drones", years: "2022 to now" },
      { title: "Computer Vision Engineer", company: "Orchard Optics", years: "2020 to 2022" },
    ],
  },
  "lucy-tremblay": {
    location: "Kansas City, MO", yearsExperience: 13, sources: ["Resume", "Recruiter notes"],
    skills: { "People management": 5, Hiring: 5, "Distributed systems": 6, Roadmapping: 4, "On-call": 7 },
    history: [
      { title: "Engineering Manager", company: "Palletworks", years: "2021 to now" },
      { title: "Senior Backend Engineer", company: "Palletworks", years: "2017 to 2021" },
    ],
  },
  "omar-farouk": {
    location: "Dallas, TX", yearsExperience: 12, sources: ["Resume"],
    skills: { "People management": 4, Hiring: 3, "Distributed systems": 8, "On-call": 6 },
    history: [
      { title: "Engineering Manager, Dispatch", company: "Freightline Labs", years: "2022 to now" },
      { title: "Staff Engineer", company: "Freightline Labs", years: "2018 to 2022" },
    ],
  },
};
