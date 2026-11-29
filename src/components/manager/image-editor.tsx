"use client";

import Image from "next/image";
import { useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { changePropertyImage, uploadPropertyImage } from "@/lib/actions/manager-images";

export function ImageEditor({ id, photos, cover }: { id: string; photos: { id: string; url: string }[]; cover: string }) {
  const picker = useRef<HTMLInputElement>(null);
  const [pending, start] = useTransition();
  const [file, setFile] = useState("");
  const [error, setError] = useState("");
  function upload(files: FileList | null) {
    if (!files?.length || pending) return;
    const selected = [...files];
    setError("");
    start(async () => {
      for (const image of selected.slice(0, 8 - photos.length)) {
        setFile(image.name);
        const form = new FormData(); form.append("photo", image);
        const result = await uploadPropertyImage(id, form).catch(() => ({ ok: false, error: "Couldn’t upload this photo." }));
        if (!result.ok) { const message = result.error ?? "Couldn’t upload this photo."; setError(`${image.name}: ${message}`); toast.error(message); break; }
        toast.success(`${image.name} uploaded.`);
      }
      if (selected.length > 8 - photos.length) setError("Some files were skipped. A property can have up to eight photos.");
      setFile("");
    });
  }
  function change(imageId: string, operation: string) {
    setError("");
    start(async () => {
      const result = await changePropertyImage(id, imageId, operation).catch(() => ({ ok: false, error: "Couldn’t update the photos." }));
      if (result.ok) toast.success("Photos updated.");
      else { const message = result.error ?? "Couldn’t update the photos."; setError(message); toast.error(message); }
    });
  }

  return <section className="space-y-4 rounded-lg border bg-card p-6"><h2 className="text-xl/7 font-semibold">Property photos</h2>
    <div className="space-y-2 rounded-lg border border-dashed border-input p-6" onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); upload(event.dataTransfer.files); }}>
      <input hidden ref={picker} type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => { upload(event.currentTarget.files); event.currentTarget.value = ""; }} />
      <Button variant="secondary" disabled={pending || photos.length >= 8} onClick={() => picker.current?.click()}>Choose photos</Button>
      <p className="text-sm text-muted-foreground">Or drop photos here. JPEG, PNG or WebP, up to 4 MB each. {photos.length}/8 photos.</p>
      {file && <p role="status" className="break-all text-sm">Uploading {file}…</p>}
    </div>
    {error && <p role="alert" className="rounded-lg bg-destructive/10 p-2 text-sm">{error}</p>}
    {!photos.length ? <p className="text-sm text-muted-foreground">Add a photo to set the property cover.</p> : <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{photos.map((photo, index) => <li key={photo.id} className="space-y-2 overflow-hidden rounded-lg border p-2">
      <div className="relative aspect-4/3 overflow-hidden rounded-lg bg-secondary"><Image src={photo.url} alt={`Property photo ${index + 1}`} fill sizes="(min-width: 64rem) 25vw, 50vw" className="object-cover" /></div>
      <div className="flex flex-wrap gap-1"><Button size="sm" variant="secondary" disabled={pending || photo.url === cover} onClick={() => change(photo.id, "cover")}>{photo.url === cover ? "Cover" : "Make cover"}</Button><Button size="sm" variant="ghost" disabled={pending} onClick={() => change(photo.id, "remove")}>Remove</Button>
        <Button size="sm" variant="ghost" disabled={pending || !index} aria-label={`Move photo ${index + 1} up`} onClick={() => change(photo.id, "up")}>Up</Button><Button size="sm" variant="ghost" disabled={pending || index === photos.length - 1} aria-label={`Move photo ${index + 1} down`} onClick={() => change(photo.id, "down")}>Down</Button></div>
    </li>)}</ul>}
  </section>;
}
