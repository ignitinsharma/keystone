import { z } from "zod";
import { propertyStatuses, unitStatuses } from "@/lib/manager-status";
import { propertyTypes } from "@/lib/public-properties";

export const managerId = z.uuid();
const text = (max: number) => z.string().trim().min(1, "Required.").max(max);
const coordinate = (limit: number) => z.string().trim().refine((s) => !s || (/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(s) && Math.abs(Number(s)) <= limit), `Enter a number between −${limit} and ${limit}.`);
const cities: Record<string, [string, string]> = { bengaluru: ["12.971599", "77.594566"], mumbai: ["19.076090", "72.877426"], pune: ["18.520430", "73.856744"], gurugram: ["28.459497", "77.026634"], chandigarh: ["30.733315", "76.779419"], hyderabad: ["17.385044", "78.486671"], goa: ["15.490930", "73.827850"] };
export const amenityOptions = ["Balcony", "Covered parking", "Lift", "Power backup", "Fibre ready", "Security", "Air conditioning", "Furnished", "Garden", "Pet friendly", "Laundry room", "Shared kitchen"];

export const propertyInput = z.object({ title: text(120), type: z.enum(propertyTypes), address: text(250), city: text(80), state: text(80),
  lat: coordinate(90), lng: coordinate(180), description: text(5000), status: z.enum(propertyStatuses), amenities: z.array(text(60)).max(30),
}).superRefine((value, ctx) => {
  if (!Object.hasOwn(cities, value.city.toLowerCase())) for (const key of ["lat", "lng"] as const) {
    if (!value[key]) ctx.addIssue({ code: "custom", path: [key], message: "Enter coordinates for a city outside the built-in list." });
  }
}).transform((value) => {
  const fallback = cities[value.city.toLowerCase()];
  return { ...value, lat: value.lat || fallback[0], lng: value.lng || fallback[1], amenities: [...new Set(value.amenities)] };
});

const integer = (min: number, max: number) => z.string().regex(/^\d+$/, "Enter a whole number.").transform(Number).pipe(z.number().int().min(min).max(max));
export const unitInput = z.object({ label: text(60), bedrooms: integer(0, 30), bathrooms: integer(0, 30), sqft: integer(1, 1_000_000), rent: integer(0, 100_000_000), status: z.enum(unitStatuses) });
export const managerFilters = z.object({ q: z.string().trim().max(100).catch(""), status: z.enum(propertyStatuses).optional().catch(undefined), page: integer(1, 100_000).catch(1) });
export function likeText(q: string) { return `%${q.replace(/[\\%_]/g, "\\$&")}%`; }
