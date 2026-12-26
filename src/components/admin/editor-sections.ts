export type EditorSection = { slug: string; label: string };

/** Invitation sections in tab order. "overview" monitors; the rest edit. */
export const EDITOR_SECTIONS: EditorSection[] = [
  { slug: "overview", label: "Ringkasan" },
  { slug: "general", label: "Umum" },
  { slug: "people", label: "Mempelai" },
  { slug: "events", label: "Acara" },
  { slug: "content", label: "Teks" },
  { slug: "features", label: "Fitur" },
  { slug: "gallery", label: "Galeri" },
  { slug: "gifts", label: "Hadiah" },
  { slug: "guests", label: "Tamu" },
  { slug: "responses", label: "Respons" },
  { slug: "publish", label: "Terbit" },
];

/** Sections that are plain forms and leave room for the readiness list beside them. */
export const FORM_SECTIONS: ReadonlySet<string> = new Set([
  "general", "people", "events", "content", "features", "gallery", "gifts",
]);
