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

Run `npm run db:github` to load the GitHub activity shown on candidate
timelines. It needs a `GITHUB_TOKEN` (any token that can read public data) and
covers every contact with a GitHub URL, which can take 10 minutes or more. To
load just some, name them: `npm run db:github -- torvalds dhh`. The site itself
doesn't need the token.

## Jev X-ray

Each candidate has an X-ray page that shows how TypeSafe's Jev would judge them
for the role and how code turns its answers into a rank. A role gets one once
its questions and resumes are listed in `src/data/jev/index.ts`; the roles with
no candidates aren't there yet.

Jev's answers are saved in `src/data/jev/answers.json`, so viewing a page doesn't
call it. After changing a question or resume, set `TYPESAFE_API_KEY` in
`.env.local` and run `npm run jev:record` to ask again.

## Add people by LinkedIn URL

List them in `etc/candidates.csv` with a `linkedin_url` column and, if you know
it, a `github_url` column. Git ignores everything in `etc/`. Then, with
`GLASSER_API_KEY` and `TYPESAFE_API_KEY` in `.env.local`:

1. `npm run db:enrich -- --lookup` buys each person's work history from People
   Data Labs through Glasser, for $0.28 each. Nobody is bought twice.
2. `npm run db:enrich` has Jev score them for each role and prints the matches.
3. `npm run db:enrich -- --save` writes those matches to the database.

Set `SITE_PASSWORD` on the server first, because these are real people.

## Added requirements

On a role's page, the recruiter can add requirements the posting left out. Jev
checks each one against the candidates' resumes, which needs `TYPESAFE_API_KEY`
on the server. They count towards the X-ray's rank but not the main score.
Importing jobs keeps them; reseeding the sample candidates clears Jev's checks,
and the page then offers to run them again.

Set `SITE_PASSWORD` to put the whole site behind one shared password (any
username works). A deployed site without it is open to read, with editing off.

## Use Turso

Set `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` in `.env.local`, then run
`npm run db:setup`. Vercel and Render need the same two variables, because the
build reads roles from the database.

## Deploy to Render

Set up Turso first. Then, in the Render Dashboard, create a Blueprint from this
repo. It reads `render.yaml` and asks for the two Turso variables, the site
password and the TypeSafe key.

## Where things are

- `scripts/import-roles.ts`: loads roles from the job board
- `scripts/import-github.ts`: loads monthly GitHub activity for contacts
- `scripts/data/requirements.ts`: each role's checkable requirements
- `scripts/data/sample-candidates.ts`: the invented candidates
- `src/data/queries.ts`: the only module pages read data through
- `src/db/schema.ts`: the Drizzle schema (migrations in `drizzle/`)
- `src/lib/jev.ts`: how the X-ray asks Jev, and its ranking math
- `src/data/jev/`: each role's X-ray questions, invented resumes and Jev's answers
- `src/lib/scoring.ts`: the scoring rubric, weights and strong-match cutoff
- `src/app/`: employers, roles, role and candidate pages
