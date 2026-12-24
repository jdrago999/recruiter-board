# Recruiter Board

A dashboard that matches a recruiter's LinkedIn contacts to employers' open roles.

This first version is a mockup: no login, no database connection and no API
calls. Every employer, role and person is invented.

## Run it

```sh
npm install
npm run dev
```

## Where things are

- `src/data/mock.ts`, `src/data/mock-profiles.ts`: the sample data
- `src/data/queries.ts`: the only module pages read data through
- `src/db/schema.ts`: the Drizzle schema for Turso (migrations in `drizzle/`)
- `src/lib/scoring.ts`: the scoring rubric, weights and strong-match cutoff
- `src/app/`: employers, roles, role and candidate pages
