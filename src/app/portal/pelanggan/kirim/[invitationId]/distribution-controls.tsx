"use client";

import { ChevronDown } from "lucide-react";
import { useActionState, useState, useTransition } from "react";

import { FormField } from "@/components/admin/form-field";
import { FormMessage } from "@/components/admin/form-message";
import { SubmitButton } from "@/components/admin/submit-button";
import { Button, buttonVariants } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { buildWhatsAppUrl } from "@/lib/marketing/whatsapp";
import {
  DEFAULT_DISTRIBUTION_MESSAGE,
  DISTRIBUTION_VARIABLES,
  MESSAGE_LIMIT,
  renderDistributionMessage,
} from "@/lib/portal/distribution";
import { cn } from "@/lib/utils";

import { recordDistribution, saveDistributionTemplate } from "./actions";

export function TemplateEditor({ invitationId, template, example }: {
  invitationId: string;
  template: string;
  example: Parameters<typeof renderDistributionMessage>[1];
}) {
  const [draft, setDraft] = useState(template);
  const [state, action] = useActionState<{ ok?: string; error?: string }, FormData>(async (previous, form) => {
    try {
      const result = await saveDistributionTemplate(invitationId, previous, form);
      if (result.ok && form.get("intent") === "reset") setDraft(DEFAULT_DISTRIBUTION_MESSAGE);
      return result;
    } catch {
      return { error: "Template belum tersimpan. Coba lagi." };
    }
  }, {});

  return (
    <details className="group rounded-xl border bg-card">
      <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-2 px-4 py-3 font-semibold sm:px-5">
        Template pesan
        <ChevronDown aria-hidden="true" className="size-4 text-muted-foreground group-open:rotate-180" />
      </summary>
      <div className="grid gap-4 border-t p-4 sm:p-5">
        <form action={action} className="grid gap-4 lg:grid-cols-2">
          <div className="grid min-w-0 gap-2">
            <FormField id="distribution-template" label="Pesan WhatsApp">
              <Textarea id="distribution-template" rows={8} name="template" maxLength={MESSAGE_LIMIT}
                value={draft} onChange={(event) => setDraft(event.target.value)} />
            </FormField>
            <ul aria-label="Variabel yang tersedia" className="flex flex-wrap gap-1 text-xs">
              {DISTRIBUTION_VARIABLES.map((token) => <li key={token} className="rounded bg-muted px-1.5 py-1 font-mono">{token}</li>)}
            </ul>
          </div>
          <div className="min-w-0">
            <p className="mb-1.5 text-sm font-medium">Pratinjau pesan</p>
            <p className="rounded-lg bg-secondary p-3 text-sm whitespace-pre-wrap [overflow-wrap:anywhere]">
              {renderDistributionMessage(draft, example)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 lg:col-span-2">
            <SubmitButton className="min-h-11" name="intent" value="save">Simpan template</SubmitButton>
            <SubmitButton className="min-h-11" name="intent" value="reset" variant="outline">Reset ke bawaan</SubmitButton>
          </div>
        </form>
        <FormMessage tone="error">{state.error}</FormMessage>
        <FormMessage tone="success">{state.ok}</FormMessage>
      </div>
    </details>
  );
}

export function DistributionControls({ invitationId, guestId, phone, url, message, previewPath, sent }: {
  invitationId: string;
  guestId: string;
  phone: string | null;
  url: string | null;
  message: string | null;
  previewPath: string;
  sent: boolean;
}) {
  const [feedback, setFeedback] = useState<{ text: string; error?: boolean } | null>(null);
  const [pending, startTransition] = useTransition();

  function record(action: "open" | "mark" | "undo") {
    setFeedback(null);
    startTransition(async () => {
      try {
        const result = await recordDistribution(invitationId, guestId, action);
        if (result.error) setFeedback({ text: result.error, error: true });
      } catch {
        setFeedback({ text: "Aktivitas belum tercatat. Coba lagi.", error: true });
      }
    });
  }

  async function copy(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      setFeedback({ text: `${label} disalin.` });
    } catch {
      setFeedback({ text: "Salin teks dari bagian Pesan dan link.", error: true });
    }
  }

  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap gap-2">
        {phone && message ? (
          <a href={buildWhatsAppUrl(phone, message)} target="_blank" rel="noopener noreferrer"
            onClick={() => record("open")} className={cn(buttonVariants(), "min-h-11")}>
            Buka WhatsApp
          </a>
        ) : null}
        {url ? (
          <a href={previewPath} target="_blank" rel="noopener noreferrer"
            className={cn(buttonVariants({ variant: "outline" }), "min-h-11")}>Pratinjau undangan</a>
        ) : null}
        {sent || url ? (
          <Button className="min-h-11" variant="outline" disabled={pending} onClick={() => record(sent ? "undo" : "mark")}>
            {sent ? "Batalkan tanda terkirim" : "Tandai terkirim"}
          </Button>
        ) : null}
      </div>
      {url && message ? (
        <details className="group">
          <summary className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm font-medium underline-offset-4 hover:underline">
            Pesan dan link
            <ChevronDown aria-hidden="true" className="size-4 text-muted-foreground group-open:rotate-180" />
          </summary>
          <p className="rounded-lg bg-muted p-3 text-sm whitespace-pre-wrap [overflow-wrap:anywhere]">{message}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button className="min-h-11" variant="outline" onClick={() => copy(message, "Pesan")}>Salin pesan</Button>
            <Button className="min-h-11" variant="outline" onClick={() => copy(url, "Link")}>Salin link</Button>
          </div>
        </details>
      ) : null}
      {feedback ? (
        <p role={feedback.error ? "alert" : "status"} className={cn("text-sm", feedback.error ? "text-destructive" : "text-muted-foreground")}>
          {feedback.text}
        </p>
      ) : null}
    </div>
  );
}
