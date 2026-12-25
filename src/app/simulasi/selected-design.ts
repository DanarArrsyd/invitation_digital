import { getListedTemplates, type MarketingTemplate } from "@/server/marketing/queries";

export type DesignSearchParams = { desain?: string | string[] };

/** The chosen design from the live catalogue, or its first entry. */
export async function getSelectedDesign(params: DesignSearchParams): Promise<MarketingTemplate | null> {
  const templates = await getListedTemplates();
  return templates.find((template) => template.slug === params.desain) ?? templates[0] ?? null;
}
