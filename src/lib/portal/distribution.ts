const variables = ["guest_name", "event_name", "event_date", "event_location", "invitation_link"] as const;
type MessageVariable = (typeof variables)[number];

export const DISTRIBUTION_VARIABLES = variables.map((variable) => `{${variable}}`);
export const MESSAGE_LIMIT = 1500;

export const DEFAULT_DISTRIBUTION_MESSAGE = `Halo {guest_name},

Kami mengundang Anda ke acara {event_name}.

Tanggal {event_date}
Lokasi {event_location}

Buka link untuk melihat detail acara dan konfirmasi kehadiran.
{invitation_link}

Terima kasih.`;

export function isDistributionTemplateValid(template: string): boolean {
  return template.length <= MESSAGE_LIMIT && template.includes("{invitation_link}") &&
    !/[{}]/.test(template.replace(/\{([a-z_]+)\}/g,
      (match, variable: string) => (variables as readonly string[]).includes(variable) ? "" : match,
    ));
}

export function renderDistributionMessage(template: string, values: Record<MessageVariable, string>): string {
  return template.replace(/\{([a-z_]+)\}/g, (match, variable: string) =>
    Object.hasOwn(values, variable) ? values[variable as MessageVariable] : match);
}
