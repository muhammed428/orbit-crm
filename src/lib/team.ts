/**
 * Workspace team members mirrored from the seeded in-memory database.
 * Swap for a `/api/team` query when wiring a real database.
 */
export const TEAM = [
  { id: "u1", name: "Ananya Rao", role: "Admin", title: "Founder & Growth Lead" },
  { id: "u2", name: "Rohan Kapoor", role: "Sales Rep", title: "Senior Account Executive" },
] as const;

export function ownerName(ownerId: string): string {
  return TEAM.find((member) => member.id === ownerId)?.name ?? "Unassigned";
}

export function ownerFirstName(ownerId: string): string {
  return ownerName(ownerId).split(" ")[0] ?? "Unassigned";
}
