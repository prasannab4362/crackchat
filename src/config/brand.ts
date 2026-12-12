/**
 * CrackChat brand configuration — the single source of truth for the
 * product name and palette.
 *
 * Anything user-visible that names the product in code (metadata,
 * logo, auth screens, sidebar) reads from here, so a future
 * rename is a one-file change. UI copy that lives in the i18n
 * catalogues (`messages/*.json`) spells the name out literally —
 * search for "CrackChat" there when renaming.
 */

export const BRAND = {
  name: "CrackChat",
  tagline: "The WhatsApp CRM for teams that care about every conversation.",
  description:
    "CrackChat is a WhatsApp CRM — shared inbox, contacts, sales pipelines, broadcasts, automations and an AI reply assistant on the official WhatsApp Business API.",

  /**
   * Brand palette. Burgundy is the primary, cream the light surface,
   * dusty pink the soft accent. The CSS tokens in `globals.css`
   * (`html[data-theme="crackchat"]` + the MODE blocks) mirror these.
   */
  colors: {
    burgundy: "#7B1E3A",
    burgundyDeep: "#561127",
    burgundyBright: "#B23A5A",
    cream: "#F7F0E6",
    creamSoft: "#FFFBF5",
    dustyPink: "#D8A7B1",
    dustyPinkSoft: "#EED5DA",
  },
} as const;
