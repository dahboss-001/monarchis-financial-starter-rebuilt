// Pure record-scoping helpers shared by detail pages and tests.
// Detail pages only ever search an already owner-scoped overview, so a
// foreign id is indistinguishable from a missing one (404, no leak).
export function findById<T extends { id: string }>(rows: T[], id: string): T | undefined {
  if (!id || id.length > 200) return undefined;
  return rows.find((r) => r.id === id);
}
export function relatedToCustomer<T extends { ownerId?: string }>(
  rows: T[],
  customer: { id: string; email: string },
  emailOf: (row: T) => string,
): T[] {
  const email = customer.email.toLowerCase();
  return rows.filter((r) => r.ownerId === customer.id || emailOf(r).toLowerCase() === email);
}
