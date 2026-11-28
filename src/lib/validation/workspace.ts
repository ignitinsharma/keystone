import { z } from "zod";
import { inquirySchema } from "./inquiry";
import { managerId } from "./manager-properties";
import { maintenanceStatuses, priorities } from "../status";

export const tenantInput = inquirySchema.pick({ name: true, email: true, phone: true });
const money = z.string().trim().regex(/^\d+$/, "Enter an amount in whole rupees.").transform(Number).pipe(z.int().min(0).max(2_147_483_647));
export const dateInput = z.iso.date("Choose a valid date.").refine((date) => date >= "1900-01-01" && date < "9999-01-01", "Choose a date between 1900 and 9998.");
export const leaseInput = z.object({ tenantId: managerId, unitId: managerId, startDate: dateInput, endDate: dateInput, monthlyRent: money.refine((rent) => rent > 0, "Enter a positive rent."), deposit: money })
  .refine(({ startDate, endDate }) => endDate > startDate, { path: ["endDate"], message: "End date must be after the start date." });

export const searchInput = z.string().trim().max(120).catch("");
export const monthInput = z.string().regex(/^(?:19\d\d|[2-9]\d{3})-(?:0[1-9]|1[0-2])$/);
export const requestFields = z.object({ title: z.string().trim().min(2, "Enter a title.").max(120), description: z.string().trim().min(1, "Enter a description.").max(3000), priority: z.enum(priorities) });
export const newRequestInput = requestFields.extend({ propertyId: managerId, unitId: managerId });
export const updateRequestInput = requestFields.extend({ status: z.enum(maintenanceStatuses) });
