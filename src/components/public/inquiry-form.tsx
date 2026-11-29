"use client";

import { useActionState, useEffect, useId, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { createInquiry } from "@/lib/actions/inquiries";
import { readInquiry, validateInquiry, type InquiryState } from "@/lib/validation/inquiry";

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

  return <form action={action} noValidate className="space-y-4" aria-busy={pending} onSubmit={(event) => {
    const values = readInquiry(new FormData(event.currentTarget));
    if (values.website) return;
    const result = validateInquiry(values);
    if (result.fields) {
      event.preventDefault();
      setClientErrors(result.fields);
      const first = Object.keys(result.fields)[0];
      const field = first && event.currentTarget.elements.namedItem(first);
      if (field instanceof HTMLElement) field.focus();
    } else setClientErrors(undefined);
  }}>
    {([ ["name", "Name", "text", "name", 80], ["email", "Email", "email", "email", 254], ["phone", "Phone", "tel", "tel", 16], ["preferredDate", "Preferred date (optional)", "date", undefined, undefined] ] as const).map(([name, label, type, autoComplete, maxLength]) =>
      <Field key={name} name={name} label={label} error={fields?.[name]}>{(attrs) => <Input {...attrs} defaultValue={state.values?.[name]} type={type} autoComplete={autoComplete} required={name !== "preferredDate"} maxLength={maxLength} className="h-control-lg px-5" />}</Field>)}
    <Field name="message" label="Message" error={fields?.message}>{(attrs) => <Textarea {...attrs} defaultValue={state.values?.message} required maxLength={500} placeholder="Tell us when you’d like to visit." />}</Field>
    <div hidden><label htmlFor={`${id}-website`}>Leave this field empty</label><input id={`${id}-website`} name="website" autoComplete="off" tabIndex={-1} /></div>
    {state.error && <p role="alert" className="rounded-lg bg-destructive/10 p-2 text-sm text-foreground">{state.error}</p>}
    <Button type="submit" size="lg" className="w-full" disabled={pending}>{pending ? "Sending…" : "Send request"}</Button>
  </form>;
}
