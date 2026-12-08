export type RuleRow = { questionId: string; optionId: string; requirementId: string; effect: "REQUIRE" | "EXCLUDE" };
export type ReqRow = { id: string; code: string; name: string; description: string; documentType: string; requiredByDefault: boolean; order: number };

export function evaluateRequirements(reqs: ReqRow[], rules: RuleRow[], answers: Record<string, string>) {
  const required = new Map<string, boolean>();
  for (const r of reqs) required.set(r.id, r.requiredByDefault);
  for (const rule of rules) {
    const selected = answers[rule.questionId];
    if (selected && selected === rule.optionId) {
      if (rule.effect === "REQUIRE") required.set(rule.requirementId, true);
      if (rule.effect === "EXCLUDE") required.set(rule.requirementId, false);
    }
  }
  return reqs
    .filter((r) => required.get(r.id))
    .sort((a, b) => a.order - b.order)
    .map((r) => ({ ...r, applicable: true }));
}
