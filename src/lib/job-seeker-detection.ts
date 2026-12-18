// Spots customer-requirement messages that are really job applications
// ("I need this job to support my family"), so job seekers can be sent to
// worker sign-up instead of filing a hiring request nobody will answer.
const jobSeekerPatterns = [
  /\b(i|we)\s+(really\s+)?(need|want)\s+(this|a|any|some)?\s*(job|work|naukri|nokri)\b/,
  /\bneed\s+(a\s+|any\s+)?(job|naukri|nokri)\b/,
  /\blooking\s+for\s+(a\s+|any\s+)?(job|work|employment)\b/,
  /\b(job|kaam|kam|naukri|nokri)\s+(chahiye|chahye|chaheye|chaiye|dein|do)\b/,
  /\bhire\s+me\b/,
  /\bapply(ing)?\s+for\s+(this\s+|the\s+|a\s+)?(job|post|position)\b/,
  /\bsupport\s+my\s+family\b/,
  /\bi\s+am\s+(available|interested)\s+(for|in)\s+(this\s+)?(job|work)\b/,
  /\bmy\s+(cv|resume)\b/,
  /نوکری|ملازمت\s*چاہیے|کام\s*چاہیے|مجھے\s*کام/,
];

export function looksLikeJobSeeker(text: string) {
  const normalized = text.toLowerCase().replace(/\s+/g, " ");

  return jobSeekerPatterns.some((pattern) => pattern.test(normalized));
}
