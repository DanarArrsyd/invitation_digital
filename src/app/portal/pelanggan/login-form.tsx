"use client";

import { useActionState, useState } from "react";

import { FormField } from "@/components/admin/form-field";
import { SubmitButton } from "@/components/admin/submit-button";
import { TurnstileWidget } from "@/components/TurnstileWidget";
import { Input } from "@/components/ui/input";

import { requestCheckoutPortalCode, verifyCheckoutPortalCode } from "./actions";

export function PortalLoginForm() {
  const [email, setEmail] = useState("");
  const [request, requestAction] = useActionState(requestCheckoutPortalCode, {});

  return (
    <div className="grid gap-4">
      <form action={requestAction} className="grid gap-4 rounded-xl border bg-card p-4 sm:p-6">
        <FormField id="portal-email" label="Email pesanan">
          <Input id="portal-email" name="email" type="email" autoComplete="email" maxLength={254}
            className="min-h-11 text-base" required value={email} onChange={(event) => setEmail(event.target.value)} />
        </FormField>
        <TurnstileWidget compact />
        {request.error ? <p role="alert" className="text-sm text-destructive">{request.error}</p> : null}
        <SubmitButton className="min-h-11 w-fit" pendingText="Meminta kode…">
          {request.email ? "Minta kode baru" : "Minta kode masuk"}
        </SubmitButton>
      </form>
      {request.email ? <VerifyCodeForm key={request.email} email={request.email} /> : null}
    </div>
  );
}

function VerifyCodeForm({ email }: { email: string }) {
  const [verification, action] = useActionState(verifyCheckoutPortalCode, {});

  return (
    <form action={action} className="grid gap-4 rounded-xl border bg-card p-4 sm:p-6">
      <p role="status" className="text-sm text-muted-foreground">
        Jika akses sudah aktif, kode masuk dikirim ke <span className="font-medium text-foreground [overflow-wrap:anywhere]">{email}</span>. Periksa juga folder spam.
      </p>
      <input type="hidden" name="email" value={email} />
      <FormField id="portal-token" label="Kode masuk">
        <Input id="portal-token" name="token" inputMode="numeric" autoComplete="one-time-code"
          pattern="[0-9]{6,10}" minLength={6} maxLength={10} required className="min-h-11 text-base" />
      </FormField>
      {verification.error ? <p role="alert" className="text-sm text-destructive">{verification.error}</p> : null}
      <SubmitButton className="min-h-11 w-fit" pendingText="Memeriksa kode…">Masuk ke portal</SubmitButton>
    </form>
  );
}
