/** Nickname for UI when it adds information beyond the display name. */
export function visibleMemberNickname(name: string, nickname?: string): string | undefined {
  if (!nickname) return undefined;
  return normalizeMemberLabel(nickname) === normalizeMemberLabel(name) ? undefined : nickname;
}

function normalizeMemberLabel(value: string): string {
  return value.normalize('NFKC').replace(/\s+/g, ' ').trim().toLocaleLowerCase('en');
}
