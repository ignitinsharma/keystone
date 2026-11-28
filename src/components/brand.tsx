import Link from "next/link";

export function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex w-fit items-center gap-2 text-2xl leading-none font-semibold tracking-tight">
      <span aria-hidden="true" className="brand-mark size-5 shrink-0 bg-primary" />
      Keystone
    </Link>
  );
}
