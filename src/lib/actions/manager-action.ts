import "server-only";
import { revalidatePath, updateTag } from "next/cache";
import type { ZodError } from "zod";
import { ManagerWriteError } from "@/lib/db/manager-write";

export type ManagerResult = { ok?: true; error?: string; fields?: Record<string, string>; id?: string };

export function invalidFields(error: ZodError): ManagerResult {
  return { error: "Check the highlighted fields.", fields: Object.fromEntries(error.issues.map(({ path, message }) => [String(path[0]), message])) };
}

export async function writeManager(run: () => Promise<ManagerResult | void>): Promise<ManagerResult> {
  try { return await run() ?? { ok: true }; }
  catch (err) { return { error: err instanceof ManagerWriteError ? err.message : "Couldn’t save the change. Please try again." }; }
}

export function refreshProperties() {
  updateTag("properties");
  refreshWorkspace();
}

export function refreshWorkspace() {
  revalidatePath("/app", "layout");
}
