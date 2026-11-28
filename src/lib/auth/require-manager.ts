import "server-only";
import { getWorkspaceSession } from "./manager";

export async function requireManager() {
  const session = await getWorkspaceSession();
  if (session.status !== "manager") throw new Error("Manager access required.");
  return session;
}
