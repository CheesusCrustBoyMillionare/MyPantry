/**
 * Break a dish's method into steps for cook mode: one per sentence, and a sentence that
 * runs on with ", then" is split there too.
 */
export function splitSteps(method: string): string[] {
  return method
    .split(/(?<=[.!?])\s+/)
    .flatMap((sentence) => sentence.split(/,\s*(?:and\s+)?then\s+/i))
    .map((step) => step.trim().replace(/[.!?]*$/, ""))
    .filter(Boolean)
    .map((step) => `${step[0].toUpperCase()}${step.slice(1)}.`);
}
