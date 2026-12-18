import { type Registration, type RosterRow, type TournamentConfig } from '@/lib/models';

async function request<T>(op: string, p: Record<string, unknown> = {}): Promise<T> {
  const response = await fetch('/api/tournament', {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Chess": "1" },
    body: JSON.stringify({ op, p }),
  });
  const result = await response.json();
  if (!response.ok || result.error)
    throw new Error(result.error || "request-failed");
  return result.data;
}
export async function getConfig(): Promise<TournamentConfig | null> {
  return request<TournamentConfig | null>("config");
}

export async function readRoster(
  boardGroup: string,
  limit: number,
  offset: number,
): Promise<RosterRow[]> {
  return request<RosterRow[]>("roster", {
    board_group: boardGroup,
    limit,
    offset,
  });
}

export async function readRosterCount(): Promise<number> {
  return request<number>("roster-count");
}

export async function lookupRegistration(
  code: string,
  phone: string,
): Promise<Registration | null> {
  return request<Registration | null>("lookup", { code, phone });
}

export async function checkDuplicate(
  phone: string,
  dob: string,
): Promise<boolean> {
  return request<boolean>("duplicate", { phone, dob });
}

export async function listRegistrations(): Promise<Registration[]> {
  return request<Registration[]>("list");
}

export async function updateRegistration(
  id: string,
  patch: Partial<Registration>,
): Promise<void> {
  await request<unknown>("update", { id, patch });
}

export async function deleteRegistration(id: string): Promise<void> {
  await request<unknown>("delete", { id });
}

export async function updateConfig(
  patch: Partial<TournamentConfig>,
): Promise<void> {
  await request<unknown>("update-config", { patch });
}
