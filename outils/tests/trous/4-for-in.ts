// Trou 4 : for…in (absent de roblox-ts).
export function cles(o: Record<string, number>): string[] {
  const liste: string[] = [];
  for (const c in o) liste.push(c);
  return liste;
}
