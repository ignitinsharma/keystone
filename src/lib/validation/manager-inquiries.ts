import { z } from "zod";
import { inquiryStatuses } from "@/lib/manager-status";

export const inboxFilters = z.object({ q: z.string().trim().max(100).catch(""), status: z.enum(inquiryStatuses).optional().catch(undefined), inquiry: z.uuid().optional().catch(undefined) });
export const inquiryUpdate = z.object({ id: z.uuid(), status: z.enum(inquiryStatuses) });
