export function excerpt(text: string, max = 150) {
  return text.length > max ? text.slice(0, max).trimEnd() + "…" : text;
}

export function formatDate(date: Date) {
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
