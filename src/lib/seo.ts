// Shared helpers for page metadata.

// Fallback social-preview image, used when a page has no photo or logo of its own.
// A page that sets its own `openGraph` replaces the layout's, so it must list an image itself.
export const defaultOgImage = {
  url: "/kamker-professionals.png",
  width: 1200,
  height: 630,
  alt: "Kamker workers marketplace",
};

// Shorten user-written text for titles and descriptions without cutting a word in half.
export function clampText(text: string, max: number) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s,.;:|-]+$/, "")}…`;
}
