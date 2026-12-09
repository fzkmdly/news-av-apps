// lib/site.ts
export const SITE_URL = (
  process.env.SITE_URL ?? "http://localhost:3000"
).replace(/\/$/, "");
export const SITE_NAME = "The Daily News";
export const SITE_DESCRIPTION = "Independent news, analysis and reporting.";
