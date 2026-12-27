"use client";

import Link from "next/link";
import { type ReactNode, useState } from "react";
import { VerdictTag } from "@/components/verdict-tag";
import { type AddedRequirement, addedRequest } from "@/lib/added-requirements";
import {
  type Answers,
  choiceConfidence,
  claimRequest,
  DEFAULT_CUTOFF,
  EMPLOYERS,
  type JevRole,
  jobQuestionId,
  type Rating,
  rate,
  type Resume,
  resumeRequest,
  scoreConfidence,
  scoreOf,
  type Verdict,
  verdictOf,
  type Weights,
} from "@/lib/jev";
import { count } from "@/lib/format";

type XRayCandidate = {
  id: string;
  firstName: string;
  name: string;
  position: string;
  resume: Resume | null;
  answers: Answers | null;
  claims: string[];
  /** Jev read job titles and skills only, so its answers run low. */
  noResume: boolean;
};

const DEFAULT_WEIGHTS: Weights = { mustHave: 60, niceToHave: 30, employer: 10 };

const percent = (p: number) => `${Math.round(p * 100)}%`;

/** One step: what it is on the left, what happened on the right. */
function Step({
  title,
  feature,
  explainer,
  children,
}: {
  title: string;
  feature: string;
  explainer: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="grid gap-x-10 gap-y-4 border-t border-line pt-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)]">
      <div>
        <h2 className="text-lg font-bold">{title}</h2>
        <p className="mb-2 text-sm text-muted">{feature}</p>
        <div className="max-w-prose space-y-3 text-sm leading-relaxed">
          {explainer}
        </div>
      </div>
      <div className="min-w-0 rounded-lg border border-line bg-surface px-4 py-4 sm:px-5">
        {children}
      </div>
    </section>
  );
}

/** A probability from 0 to 1, with the unsure range marked when given. */
function ProbabilityBar({
  value,
  cutoff,
}: {
  value: number;
  cutoff?: number;
}) {
  return (
    <div aria-hidden className="relative h-2 rounded-full bg-track">
      <div
        className="h-full rounded-full bg-accent"
        style={{ width: percent(value) }}
      />
      {cutoff !== undefined &&
        [1 - cutoff, cutoff].map((at, i) => (
          <div
            key={i}
            className="absolute -inset-y-1 w-0.5 bg-muted"
            style={{ left: percent(at) }}
          />
        ))}
    </div>
  );
}

function NoulRow({
  label,
  question,
  value,
  cutoff,
  note,
}: {
  label: string;
  question?: string;
  value: number;
  cutoff: number;
  note?: ReactNode;
}) {
  return (
    <li className="py-3 first:pt-0 last:pb-0">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-bold">{label}</p>
          {question && (
            <p className="text-sm text-muted">{question.replaceAll("`", "")}</p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span className="font-bold tabular-nums">{value.toFixed(2)}</span>
          <VerdictTag verdict={verdictOf(value, cutoff)} />
        </div>
      </div>
      <div className="mt-2">
        <ProbabilityBar value={value} cutoff={cutoff} />
      </div>
      {note && <p className="mt-2 text-sm text-muted">{note}</p>}
    </li>
  );
}

/** The probability of each level or option. */
function Distribution({ rows }: { rows: { label: string; p: number }[] }) {
  const top = Math.max(...rows.map((r) => r.p));
  return (
    <ul className="space-y-2.5 text-sm">
      {rows.map(({ label, p }) => (
        <li key={label}>
          <div className="mb-1 flex justify-between gap-4">
            <span className={p === top ? "font-bold" : ""}>{label}</span>
            <span className="tabular-nums">{percent(p)}</span>
          </div>
          <ProbabilityBar value={p} />
        </li>
      ))}
    </ul>
  );
}

function RequestDetails({ label, body }: { label: string; body: object }) {
  return (
    <details className="mt-4 text-sm">
      <summary className="cursor-pointer text-accent">{label}</summary>
      <pre
        tabIndex={0}
        className="mt-2 max-h-96 overflow-auto rounded bg-canvas p-3 text-xs leading-relaxed"
      >
        {JSON.stringify({ model: "jev-1.16.0", ...body }, null, 2)}
      </pre>
    </details>
  );
}

function Slider({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 5,
  display,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  display: string;
}) {
  return (
    <label className="block text-sm">
      <span className="flex justify-between gap-4">
        {label}
        <span className="font-bold tabular-nums">{display}</span>
      </span>
      <input
        type="range"
        className="mt-1 w-full accent-accent"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

export function XRay({
  role,
  added,
  contactId,
  rolePath,
  year,
  candidates,
}: {
  role: JevRole;
  added: AddedRequirement[];
  contactId: string;
  rolePath: string;
  year: number;
  candidates: XRayCandidate[];
}) {
  const [weights, setWeights] = useState(DEFAULT_WEIGHTS);
  const [cutoff, setCutoff] = useState(DEFAULT_CUTOFF);
  const settings = { cutoff, weights, year };

  const candidate = candidates.find((c) => c.id === contactId)!;
  // One that's missing an answer would tilt the rank, so it waits.
  const readable = candidates.filter((c) => c.resume && c.answers);
  const counted = added.filter((r) =>
    readable.every((c) => r.checks[c.id] !== undefined),
  );
  const waiting = added.filter((r) => !counted.includes(r));
  const rated = candidates
    .flatMap((c) =>
      c.resume && c.answers
        ? [
            {
              ...c,
              rating: rate(
                role,
                c.resume,
                c.answers,
                settings,
                counted.map((r) => ({ ...r, probability: r.checks[c.id] })),
              ),
            },
          ]
        : [],
    )
    .sort((a, b) => b.rating.fit - a.rating.fit);
  const unrated = candidates.filter((c) => !c.resume || !c.answers);
  const rank = rated.findIndex((c) => c.id === contactId) + 1;
  const { resume, answers } = candidate;
  const listed = [...role.skills, ...role.minYears, ...counted];
  const mustHaves = 1 + listed.filter((r) => r.mustHave).length;
  const hasNiceToHaves = listed.some((r) => !r.mustHave);
  const rating = rated[rank - 1]?.rating;

  const ranking = (
    <Ranking
      hasNiceToHaves={hasNiceToHaves}
      rated={rated}
      unrated={unrated}
      contactId={contactId}
      rolePath={rolePath}
      weights={weights}
      onWeights={setWeights}
    />
  );

  if (!resume || !answers || !rating) {
    return (
      <div className="mt-8 space-y-10">
        <Step
          title="Nothing for Jev to read"
          feature="Check before asking"
          explainer={
            <p>
              Jev answers from what you send it. With only a job title, it would
              still return probabilities, and they would look like a judgment of
              the person. So code checks for a resume first and doesn&apos;t
              ask.
            </p>
          }
        >
          <p className="font-bold">{candidate.position}</p>
          <p className="mt-1 text-sm text-muted">
            This is all that&apos;s on file for {candidate.firstName}. The next
            step is to ask for a resume.
          </p>
          {rated[0] && (
            <Link
              href={`${rolePath}/candidates/${rated[0].id}/x-ray`}
              className="mt-4 inline-block text-sm text-accent underline"
            >
              See a full X-ray for {rated[0].name}
            </Link>
          )}
        </Step>
        {ranking}
      </div>
    );
  }

  const weighted =
    weights.mustHave > 0 ||
    weights.employer > 0 ||
    (hasNiceToHaves && weights.niceToHave > 0);
  const request = resumeRequest(role, resume);
  const unsure = rating.signals.filter((s) => s.verdict === "unsure");
  const depthConfidence = scoreConfidence(answers.depth);
  const employerRows = Object.entries(answers.employer)
    .map(([key, p]) => ({ label: EMPLOYERS[key].label, p }))
    .sort((a, b) => b.p - a.p);

  return (
    <div className="mt-8 space-y-10">
      <section
        aria-label="Result"
        className="grid gap-x-10 gap-y-5 rounded-lg border border-line bg-surface px-4 py-5 sm:grid-cols-[auto_1fr] sm:px-6"
      >
        <div>
          <p className="text-3xl font-bold">
            {weighted ? `${rating.band} fit` : "Not ranked"}
          </p>
          <p className="mt-1 text-sm text-muted tabular-nums">
            {weighted
              ? `${Math.round(rating.fit)} out of 100, ranked ${rank} of ${rated.length}`
              : "Every weight is zero"}
          </p>
        </div>
        <dl className="grid gap-4 text-sm sm:grid-cols-3">
          {(["yes", "unsure", "no"] as const).map((verdict) => (
            <div key={verdict}>
              <dt className="mb-1.5">
                <VerdictTag verdict={verdict} />
              </dt>
              <dd>
                {rating.signals
                  .filter((s) => s.verdict === verdict)
                  .map((s) => s.label)
                  .join(", ") || "None"}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <Step
        title="1. Send the resume"
        feature="State and questions"
        explainer={
          <>
            <p>
              Each request to Jev holds a <strong>state</strong>, which is what
              to read, and a set of <strong>questions</strong>. Jev reads the
              resume once and answers every question separately, so one answer
              can&apos;t sway another.
            </p>
            <p>
              Name, location and photo stay out of this request, because they
              shouldn&apos;t affect the rank. Employers and dates can still hint
              at a person&apos;s background, so results need checking for bias.
            </p>
          </>
        }
      >
        <ol className="space-y-4">
          {resume.history.map((job, i) => (
            <li key={i}>
              <p className="font-bold">
                {job.title}, {job.company}
              </p>
              <p className="text-sm text-muted">
                {job.from} to {job.to ?? "now"}
              </p>
              <ul className="mt-1 list-disc space-y-0.5 pl-4 text-sm marker:text-muted">
                {job.details.map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
        {resume.skills && resume.skills.length > 0 && (
          <p className="mt-4 text-sm">
            <strong>Listed skills:</strong> {resume.skills.join(", ")}
          </p>
        )}
        <RequestDetails
          label={`Show the request (${count(Object.keys(request.questions).length, "question")})`}
          body={request}
        />
      </Step>

      <Step
        title="2. Check each skill"
        feature="Noul: a yes/no question"
        explainer={
          <>
            <p>
              A <strong>Noul</strong> returns one number: the probability that
              the answer is yes. Near 1 is a clear yes, near 0 a clear no, and
              the middle means Jev can&apos;t tell.
            </p>
            <p>
              One narrow question per skill shows exactly where a candidate
              gains or loses ground, which &ldquo;Is this a good
              candidate?&rdquo; never could.
            </p>
            <p>
              <strong>In the rank:</strong> each probability counts as partial
              credit. Anything in the unsure range becomes a question for the
              recruiter.
            </p>
            <Slider
              label="Count as yes from"
              value={cutoff}
              min={0.55}
              max={0.95}
              step={0.05}
              display={cutoff.toFixed(2)}
              onChange={setCutoff}
            />
            <p className="text-muted">
              Moving this changes the labels, and some years of experience
              below. TypeSafe suggests starting at 0.7 for yes and 0.3 for no.
            </p>
          </>
        }
      >
        <ul className="divide-y divide-line">
          {role.skills.map(({ id, label, mustHave, question }) => (
            <NoulRow
              key={id}
              label={`${label} (${mustHave ? "must have" : "nice to have"})`}
              question={question.instructions}
              value={answers.nouls[id]}
              cutoff={cutoff}
            />
          ))}
        </ul>
        {counted.length > 0 && (
          <>
            <h3 className="mt-6 mb-3 text-sm text-muted">Added by you</h3>
            <ul className="divide-y divide-line">
              {counted.map(({ id, label, note, mustHave, checks }) => (
                <NoulRow
                  key={id}
                  label={`${label} (${mustHave ? "must have" : "nice to have"})`}
                  question={note ?? undefined}
                  value={checks[contactId]}
                  cutoff={cutoff}
                />
              ))}
            </ul>
            <RequestDetails
              label="Show the request for your additions"
              body={addedRequest(resume, counted)}
            />
          </>
        )}
        {waiting.length > 0 && (
          <p className="mt-4 text-sm text-muted">
            Not in the rank until every resume is checked:{" "}
            {waiting.map((r) => r.label).join(", ")}.
          </p>
        )}
      </Step>

      <Step
        title="3. Judge depth"
        feature="Score: a position on a scale"
        explainer={
          <>
            <p>
              &ldquo;{role.depth.label}&rdquo; is a must-have with degrees, so
              yes or no loses too much. A <strong>Score</strong> spreads probability across levels
              you describe, then averages their positions.
            </p>
            <p>
              Each level describes a situation, not a grade. Jev judges levels
              one at a time, so &ldquo;better than average&rdquo; would mean
              nothing to it.
            </p>
            <p>
              <strong>Confidence</strong> drops when probability is spread over
              distant levels. That separates a real middle score from a resume
              that could be read two ways.
            </p>
            <p>
              <strong>In the rank:</strong> the score, divided by 4, is one of{" "}
              {mustHaves} must-haves that count equally. The label needs a likely level 3 or 4.
            </p>
          </>
        }
      >
        <p className="mb-4 flex flex-wrap items-baseline gap-x-6 gap-y-1">
          <span>
            Score{" "}
            <strong className="tabular-nums">
              {scoreOf(answers.depth).toFixed(2)} of 4
            </strong>
          </span>
          <span>
            Confidence{" "}
            <strong className="tabular-nums">
              {depthConfidence.toFixed(2)}
            </strong>
          </span>
        </p>
        <Distribution
          rows={role.depth.question.criteria.map((level, i) => ({
            label: `${i}. ${level}`,
            p: answers.depth[i],
          }))}
        />
        <p className="mt-4 text-sm text-muted">
          {depthConfidence < 0.5
            ? "Low confidence: the resume doesn't settle this, so a person should ask."
            : "The probability sits close together, so the score is clear enough to use."}
        </p>
      </Step>

      <Step
        title="4. Place the employer"
        feature="Choice: one option from a list"
        explainer={
          <>
            <p>
              Industries have no natural order, so this is a{" "}
              <strong>Choice</strong>. Jev gives every option a probability, and
              the list includes &ldquo;Other or unclear&rdquo; so it is never
              forced into a wrong answer.
            </p>
            <p>
              <strong>In the rank:</strong> Jev only names the industry. How
              close each one is to an AI lab is a table in our code that a
              recruiter can argue with.
            </p>
          </>
        }
      >
        <p className="mb-4 flex flex-wrap items-baseline gap-x-6 gap-y-1">
          <span>
            Pick <strong>{employerRows[0].label}</strong>
          </span>
          <span>
            Confidence{" "}
            <strong className="tabular-nums">
              {choiceConfidence(Object.values(answers.employer)).toFixed(2)}
            </strong>
          </span>
          <span>
            Closeness{" "}
            <strong className="tabular-nums">
              {percent(rating.groups.employer)}
            </strong>
          </span>
        </p>
        <Distribution rows={employerRows} />
      </Step>

      <Step
        title="5. Leave numbers to code"
        feature="Jev reads, code counts"
        explainer={
          <>
            <p>
              TypeSafe says Jev is unreliable at counting, arithmetic and
              comparing dates. So Jev decides what a job <em>was</em>, and code
              adds up how long it lasted.
            </p>
            {role.minUptime !== undefined && (
              <p>
                Uptime works the same way: Jev judges whether the resume shows
                responsibility for it, and code reads the figure and compares
                it.
              </p>
            )}
            <p>
              <strong>In the rank:</strong>{" "}
              {role.minYears.length > 0
                ? "meeting a number of years earns full credit. If it depends on a job Jev is unsure about, it earns half."
                : "nothing. This posting doesn't ask for a number of years, so they are shown but don't count."}
            </p>
          </>
        }
      >
        <Numbers
          role={role}
          resume={resume}
          answers={answers}
          rating={rating}
          cutoff={cutoff}
        />
      </Step>

      {ranking}

      {candidate.claims.length > 0 && (
        <Step
          title="7. Fact-check the summary"
          feature="A second request, using Noul"
          explainer={
            <>
              <p>
                Jev doesn&apos;t write, so a model such as Claude drafts the
                summary recruiters read. Jev then checks each statement against
                the resume.
              </p>
              <p>
                Low answers aren&apos;t always false statements. Some rest on
                things the resume doesn&apos;t say, or on comparing numbers.
                Either way, a person should look first.
              </p>
              <p>
                <strong>In the rank:</strong> nothing. This protects the
                explanation, not the order.
              </p>
            </>
          }
        >
          <ul className="divide-y divide-line">
            {candidate.claims.map((claim, i) => (
              <NoulRow
                key={claim}
                label={claim}
                value={answers.claims[i]}
                cutoff={cutoff}
                note={
                  verdictOf(answers.claims[i], cutoff) === "yes"
                    ? "Supported, so it can be shown."
                    : "Not clearly supported, so a person checks it."
                }
              />
            ))}
          </ul>
          <RequestDetails
            label="Show the request"
            body={claimRequest(resume, candidate.claims)}
          />
        </Step>
      )}

      <section className="border-t border-line pt-6">
        <h2 className="text-lg font-bold">What the recruiter does next</h2>
        <p className="mt-2 max-w-prose leading-relaxed">
          {unsure.length > 0
            ? `Ask ${candidate.firstName} about ${unsure.map((s) => s.label).join(", ")}. The resume leaves ${unsure.length === 1 ? "it" : "them"} open. `
            : `Nothing on ${candidate.firstName}'s resume is unclear for this role. `}
          The rank decides who to read first. It should never reject anyone.
        </p>
      </section>
    </div>
  );
}

function Numbers({
  role,
  resume,
  answers,
  rating,
  cutoff,
}: {
  role: JevRole;
  resume: Resume;
  answers: Answers;
  rating: Rating;
  cutoff: number;
}) {
  const verdictFor = (label: string) =>
    rating.signals.find((s) => s.label === label)?.verdict;
  const matching = role.minYears.find((m) => m.counts === "matching jobs");
  const all = role.minYears.find((m) => m.counts === "all jobs");
  const rows: { label: string; value: string; need?: string; verdict?: Verdict }[] =
    [
      {
        label: role.job.label,
        value:
          rating.possibleYears > rating.matchingYears
            ? `${rating.matchingYears} to ${count(rating.possibleYears, "year")}`
            : count(rating.matchingYears, "year"),
        need: matching && `${matching.years}+ years`,
        verdict: matching && verdictFor(matching.label),
      },
    ];
  if (all) {
    rows.push({
      label: "All engineering",
      value: count(rating.years, "year"),
      need: `${all.years}+ years`,
      verdict: verdictFor(all.label),
    });
  }
  if (role.minUptime !== undefined) {
    rows.push({
      label: "Uptime figure",
      value: rating.uptime ? `${rating.uptime}%` : "None given",
      need: `${role.minUptime}%`,
      verdict: verdictFor(role.skills.find((s) => s.id === "uptime")!.label),
    });
  }
  return (
    <>
      <h3 className="mb-3 text-sm text-muted">
        Jev: is this {role.job.kind}?
      </h3>
      <ul className="divide-y divide-line">
        {resume.history.map((job, i) => (
          <NoulRow
            key={i}
            label={`${job.title}, ${job.from} to ${job.to ?? "now"}`}
            value={answers.nouls[jobQuestionId(i)]}
            cutoff={cutoff}
          />
        ))}
      </ul>
      <h3 className="mt-6 mb-2 text-sm text-muted">Code: does it add up?</h3>
      <table className="w-full text-left text-sm">
        <thead className="sr-only">
          <tr>
            <th>Measure</th>
            <th>Found</th>
            <th>Needed</th>
            <th>Result</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="border-t border-line">
              <th className="py-2 pr-3 font-normal">{row.label}</th>
              <td className="py-2 pr-3 font-bold tabular-nums">{row.value}</td>
              <td className="py-2 pr-3 text-muted">
                {row.need ? `needs ${row.need}` : "no minimum"}
              </td>
              <td className="py-2 text-right">
                {row.verdict && <VerdictTag verdict={row.verdict} />}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

function Ranking({
  hasNiceToHaves,
  rated,
  unrated,
  contactId,
  rolePath,
  weights,
  onWeights,
}: {
  hasNiceToHaves: boolean;
  rated: (XRayCandidate & { rating: Rating })[];
  unrated: XRayCandidate[];
  contactId: string;
  rolePath: string;
  weights: Weights;
  onWeights: (weights: Weights) => void;
}) {
  const set = (key: keyof Weights) => (value: number) =>
    onWeights({ ...weights, [key]: value });
  const total =
    weights.mustHave +
    (hasNiceToHaves ? weights.niceToHave : 0) +
    weights.employer;
  const share = (value: number) => percent(total ? value / total : 0);
  const changed = (Object.keys(weights) as (keyof Weights)[]).some(
    (key) => weights[key] !== DEFAULT_WEIGHTS[key],
  );
  const link = (c: XRayCandidate) =>
    c.id === contactId ? (
      <strong aria-current="page">{c.name}</strong>
    ) : (
      <Link
        href={`${rolePath}/candidates/${c.id}/x-ray`}
        className="text-accent underline"
      >
        {c.name}
      </Link>
    );
  const missing = rated.length === 0 || !rated.some((c) => c.id === contactId);

  return (
    <Step
      title={missing ? "Everyone else, ranked" : "6. Combine and rank"}
      feature="Composite scoring, in code"
      explainer={
        <>
          <p>
            Jev never sees the other candidates or picks a winner. Code averages
            each group, applies the weights and sorts.
          </p>
          <p>
            The answers are already saved, so changing a weight re-ranks
            everyone at once without asking Jev again. Close candidates can swap
            places.
          </p>
          <div className="space-y-3 pt-1">
            <Slider
              label="Must-haves"
              value={weights.mustHave}
              display={share(weights.mustHave)}
              onChange={set("mustHave")}
            />
            {hasNiceToHaves && (
              <Slider
                label="Nice-to-haves"
                value={weights.niceToHave}
                display={share(weights.niceToHave)}
                onChange={set("niceToHave")}
              />
            )}
            <Slider
              label="Employer"
              value={weights.employer}
              display={share(weights.employer)}
              onChange={set("employer")}
            />
            {changed && (
              <button
                type="button"
                className="cursor-pointer text-accent underline"
                onClick={() => onWeights(DEFAULT_WEIGHTS)}
              >
                Reset weights
              </button>
            )}
          </div>
        </>
      }
    >
      {total === 0 ? (
        <p className="text-sm">Give at least one group some weight to rank.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-lg text-left text-sm tabular-nums">
            <thead className="text-muted">
              <tr>
                <th className="pr-3 pb-2 pl-2 font-normal">Candidate</th>
                <th className="pr-3 pb-2 text-right font-normal">Fit</th>
                <th className="pr-3 pb-2 font-normal">Band</th>
                <th className="pr-3 pb-2 text-right font-normal">Must</th>
                {hasNiceToHaves && (
                  <th className="pr-3 pb-2 text-right font-normal">Nice</th>
                )}
                <th className="pr-3 pb-2 text-right font-normal">Employer</th>
              </tr>
            </thead>
            <tbody>
              {rated.map((c, i) => (
                <tr
                  key={c.id}
                  className={`border-t border-line ${c.id === contactId ? "bg-track" : ""}`}
                >
                  <td className="py-2 pr-3 pl-2">
                    {i + 1}. {link(c)}
                    {c.noResume && (
                      <span className="block text-muted">No full resume</span>
                    )}
                  </td>
                  <td className="py-2 pr-3 text-right font-bold">
                    {Math.round(c.rating.fit)}
                  </td>
                  <td className="py-2 pr-3">{c.rating.band}</td>
                  <td className="py-2 pr-3 text-right">
                    {percent(c.rating.groups.mustHave)}
                  </td>
                  {c.rating.groups.niceToHave !== null && (
                    <td className="py-2 pr-3 text-right">
                      {percent(c.rating.groups.niceToHave)}
                    </td>
                  )}
                  <td className="py-2 pr-3 text-right">
                    {percent(c.rating.groups.employer)}
                  </td>
                </tr>
              ))}
              {unrated.map((c) => (
                <tr key={c.id} className="border-t border-line">
                  <td className="py-2 pr-3 pl-2">{link(c)}</td>
                  <td colSpan={hasNiceToHaves ? 5 : 4} className="py-2 text-muted">
                    Not enough information to rank
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-4 text-sm text-muted">
        {rated.some((c) => c.noResume) &&
          "People without a full resume score lower than they should, because Jev can't see what they did in each job. "}
        Read the bands, not the points: a gap of a few points means little.
        Strong starts at 75 and Possible at 45. These numbers use a different
        method from the sample scores elsewhere on the site.
      </p>
    </Step>
  );
}
