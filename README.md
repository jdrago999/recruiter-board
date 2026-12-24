# Recruiter Board

A dashboard that matches a recruiter's LinkedIn contacts to employers' open roles.

Roles come from TypeSafe's public job board. Candidates, their scores and their
explanations are invented until real contacts are connected. There is no login.

## Run it

```sh
npm install
npm run db:setup   # creates local.db, loads roles, adds sample candidates
npm run dev
```

Run `npm run db:import` again whenever postings change. It updates roles in
place, closes any that left the board, and lists roles whose requirements need
a look.

## Use Turso

Set `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` in `.env.local`, then run
`npm run db:setup`. Vercel needs the same two variables, because the build
reads roles from the database.

## Where things are

- `scripts/import-roles.ts`: loads roles from the job board
- `scripts/data/requirements.ts`: each role's checkable requirements
- `scripts/data/sample-candidates.ts`: the invented candidates
- `src/data/queries.ts`: the only module pages read data through
- `src/db/schema.ts`: the Drizzle schema (migrations in `drizzle/`)
- `src/lib/scoring.ts`: the scoring rubric, weights and strong-match cutoff
- `src/app/`: employers, roles, role and candidate pages
