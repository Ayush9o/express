// Turns what the user typed back into plain text before it goes in a regex (Day 10).
export function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
