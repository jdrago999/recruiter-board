// Sends requests to TypeSafe's Jev. Server only: it reads the API key.

export const JEV_MODEL = "jev-1.16.0";

export type JevAnswer = {
  noul?: number;
  probabilities?: Record<string, number>;
};

const ATTEMPTS = 3;

export async function askJev(body: object): Promise<Record<string, JevAnswer>> {
  const token = process.env.TYPESAFE_API_KEY;
  if (!token) throw new Error("Set TYPESAFE_API_KEY to ask Jev.");
  for (let attempt = 1; ; attempt++) {
    const response = await fetch("https://api.typesafe.ai/v1/systemone", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ model: JEV_MODEL, ...body }),
      signal: AbortSignal.timeout(15_000),
    });
    if (response.ok) return (await response.json()).answers;
    // Rate limited or overloaded: TypeSafe asks callers to wait and retry.
    const busy = response.status === 429 || response.status === 529;
    if (!busy || attempt === ATTEMPTS) {
      throw new Error(
        `Jev returned ${response.status}: ${await response.text()}`,
      );
    }
    await new Promise((resolve) => setTimeout(resolve, 500 * 2 ** attempt));
  }
}

export function noulFrom(answers: Record<string, JevAnswer>, id: string) {
  const value = answers[id]?.noul;
  if (value === undefined) throw new Error(`Jev didn't answer "${id}"`);
  return value;
}
