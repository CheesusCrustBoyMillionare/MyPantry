"use client";

import { planDay, useAppState } from "@/lib/store";
import { DAYS, today } from "@/lib/week";

/** Put a dish on a day of the week's plan. */
export function PlanDayPicker({ dishId }: { dishId: string }) {
  const { week } = useAppState();
  const on = DAYS.find((d) => week?.[d.id] === dishId);
  return (
    <label className="inline-flex items-center gap-2 text-sm">
      <span aria-hidden>📅</span>
      <span className="sr-only">Plan this dish for</span>
      <select
        className="field min-h-9 w-auto py-1 text-sm"
        value={on?.id ?? ""}
        onChange={(e) => {
          if (on) planDay(on.id, undefined);
          if (e.target.value) planDay(e.target.value as (typeof DAYS)[number]["id"], dishId);
        }}
      >
        <option value="">{on ? "Take off the week" : "Plan for a day…"}</option>
        {DAYS.map((d) => (
          <option key={d.id} value={d.id}>
            {d.name}
            {d.id === today() ? " (today)" : ""}
            {week?.[d.id] && week[d.id] !== dishId ? " · replaces planned dish" : ""}
          </option>
        ))}
      </select>
    </label>
  );
}
