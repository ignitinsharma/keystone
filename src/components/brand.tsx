import Link from "next/link";

export function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex w-fit items-center gap-2 font-heading text-2xl leading-none font-semibold tracking-tight">
      <span aria-hidden="true" className="size-5 shrink-0 bg-primary [clip-path:polygon(0_10%,100%_10%,80%_90%,20%_90%)]" />
      Keystone
    </Link>
  );
}
