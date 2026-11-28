"use client";

import { useActionState, useEffect, useId, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createInquiry } from "@/lib/actions/inquiries";
import { readInquiry, validateInquiry, type InquiryState, type InquiryValues } from "@/lib/validation/inquiry";

const successMessage = "Request sent. We'll get back to you within one business day.";

export function InquiryForm({ propertyId }: { propertyId: string }) {
  const [state, action, pending] = useActionState<InquiryState, FormData>(async (_previous, form) => {
    return createInquiry(propertyId, _previous, form).catch(() => ({ error: "Couldn’t send the request. Please try again." }));
  }, {});
  const [clientErrors, setClientErrors] = useState<InquiryState["fields"]>();
  const id = useId();
  useEffect(() => {
    if (state.success) toast.success(successMessage);
    else if (state.error || state.fields) toast.error(state.error ?? "Check the highlighted fields.");
  }, [state]);

  if (state.success) return <p role="status" className="rounded-lg bg-success/15 p-4 text-sm text-foreground">{successMessage}</p>;

  const fields = clientErrors ?? state.fields;
  const attrs = (name: keyof InquiryValues) => ({ id: `${id}-${name}`, name, defaultValue: state.values?.[name],
    "aria-invalid": Boolean(fields?.[name]), "aria-describedby": fields?.[name] ? `${id}-${name}-error` : undefined });
  const error = (name: keyof InquiryValues) => fields?.[name] && <p id={`${id}-${name}-error`} className="rounded-lg bg-destructive/10 p-2 text-sm text-foreground">{fields[name]}</p>;

  return <form action={action} noValidate className="space-y-4" aria-busy={pending} onSubmit={(event) => {
    const values = readInquiry(new FormData(event.currentTarget));
    if (values.website) return;
    const result = validateInquiry(values);
    if (result.fields) {
      event.preventDefault();
      setClientErrors(result.fields);
      const first = Object.keys(result.fields)[0];
      if (first) document.getElementById(`${id}-${first}`)?.focus();
    } else setClientErrors(undefined);
  }}>
    <div className="space-y-2"><Label htmlFor={`${id}-name`}>Name</Label><Input {...attrs("name")} autoComplete="name" required maxLength={80} />{error("name")}</div>
    <div className="space-y-2"><Label htmlFor={`${id}-email`}>Email</Label><Input {...attrs("email")} type="email" autoComplete="email" required maxLength={254} />{error("email")}</div>
    <div className="space-y-2"><Label htmlFor={`${id}-phone`}>Phone</Label><Input {...attrs("phone")} type="tel" autoComplete="tel" required maxLength={16} />{error("phone")}</div>
    <div className="space-y-2"><Label htmlFor={`${id}-preferredDate`}>Preferred date (optional)</Label><Input {...attrs("preferredDate")} type="date" />{error("preferredDate")}</div>
    <div className="space-y-2"><Label htmlFor={`${id}-message`}>Message</Label><Textarea {...attrs("message")} required maxLength={500} placeholder="Tell us when you’d like to visit." />{error("message")}</div>
    <div hidden><label htmlFor={`${id}-website`}>Leave this field empty</label><input id={`${id}-website`} name="website" autoComplete="off" tabIndex={-1} /></div>
    {state.error && <p role="alert" className="rounded-lg bg-destructive/10 p-2 text-sm text-foreground">{state.error}</p>}
    <Button type="submit" className="w-full" disabled={pending}>{pending ? "Sending…" : "Send request"}</Button>
  </form>;
}
