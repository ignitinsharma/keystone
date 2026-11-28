import type { inquiries, leases, maintenanceRequests, rentPayments, tenants, units } from "../../src/lib/db/schema";

const names = [
  "Ananya Rao", "Rohan Kapoor", "Meera Nair", "Kunal Shah", "Priya Deshmukh", "Arjun Iyer",
  "Neha Patil", "Vikram Sethi", "Kavya Reddy", "Siddharth Bhat", "Ishita Bose", "Dev Malhotra",
  "Sneha Kulkarni", "Aditya Jain", "Nisha Menon", "Rahul Verma", "Aditi Joshi", "Aman Gill",
  "Sana Khan", "Ritika Sood", "Nikhil George", "Tanvi Naik", "Harsh Gupta", "Diya Fernandes",
];

function contact(name: string, index: number) {
  return { name, email: `${name.toLowerCase().replaceAll(" ", ".")}@example.com`, phone: `+9190001${String(index).padStart(5, "0")}` };
}

export const tenantFixtures: (typeof tenants.$inferInsert)[] = names.map(contact);
type SeedUnit = Pick<typeof units.$inferSelect, "id" | "rent" | "status">;

const dateOnly = (date: Date) => date.toISOString().slice(0, 10);
const dayOffset = (date: Date, days: number) => new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + days));
const monthDay = (date: Date, offset: number, day: number) => new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + offset, day));

export function buildLeases(today: Date, unitRows: SeedUnit[], tenantIds: string[]): (typeof leases.$inferInsert)[] {
  const occupied = unitRows.filter((unit) => unit.status === "occupied");
  const ended = unitRows.filter((unit) => unit.status === "vacant").slice(0, 2);
  return [...occupied, ...ended].map((unit, index) => {
    const expired = index >= occupied.length;
    const expiring = index < 3;
    const start = monthDay(today, -(7 + index % 8), 1);
    const end = expired ? dayOffset(today, -16 - index) : expiring ? dayOffset(today, 10 + 8 * index) : monthDay(today, 2 + index % 7, 25);
    return {
      unitId: unit.id, tenantId: tenantIds[index], startDate: dateOnly(start), endDate: dateOnly(end),
      monthlyRent: unit.rent, deposit: unit.rent * 2, createdAt: start,
      status: expired ? "ended" : expiring ? "expiring" : "active",
    };
  });
}

type CurrentLease = Pick<typeof leases.$inferSelect, "id" | "monthlyRent" | "status">;

export function buildPayments(today: Date, rows: CurrentLease[]): (typeof rentPayments.$inferInsert)[] {
  const lastOfMonth = monthDay(today, 1, 0).getUTCDate();
  return rows.filter((lease) => lease.status !== "ended").flatMap((lease, index) =>
    Array.from({ length: 7 }, (_, slot) => {
      const month = slot - 6;
      const pending = month === 0 && index < 4;
      const overdue = month === -1 && index >= 4 && index < 8;
      const due = monthDay(today, month, pending ? Math.min(lastOfMonth, today.getUTCDate() + 3 + index) : month === 0 ? Math.min(5, today.getUTCDate()) : 5);
      const paid = dayOffset(due, month === 0 ? -Math.min(index % 3, due.getUTCDate() - 1) : (index + slot) % 5 - 2);
      if (paid.getTime() < monthDay(today, month, 1).getTime()) paid.setUTCDate(1);
      return {
        leaseId: lease.id, amount: lease.monthlyRent, dueDate: dateOnly(due), createdAt: monthDay(today, month, 1),
        status: pending ? "pending" : overdue ? "overdue" : "paid", paidAt: pending || overdue ? null : paid,
      };
    }),
  );
}

type Repair = Pick<typeof maintenanceRequests.$inferInsert, "title" | "description" | "priority" | "status">;
const repairs: Repair[] = [
  { title: "Leaky kitchen tap", description: "Water drips from the spout after the handle closes.", priority: "low", status: "open" },
  { title: "AC not cooling", description: "The bedroom unit runs but blows warm air even at 22°C.", priority: "high", status: "in_progress" },
  { title: "Lift outage", description: "The lift is switched off after repeated door sensor faults. Technician has been called.", priority: "urgent", status: "in_progress" },
  { title: "Loose wardrobe hinge", description: "The top hinge is pulling away from the wardrobe frame.", priority: "low", status: "done" },
  { title: "Bathroom exhaust stops", description: "The exhaust fan hums briefly and then cuts out.", priority: "medium", status: "open" },
  { title: "Water heater tripping breaker", description: "Turning the geyser on trips its dedicated breaker immediately.", priority: "urgent", status: "open" },
  { title: "Sliding balcony door sticks", description: "The door catches on the track at the halfway point.", priority: "low", status: "done" },
  { title: "Damp bedroom wall", description: "A damp patch beside the outside window grows after rain.", priority: "high", status: "in_progress" },
  { title: "Replace entry light", description: "The light above the unit door flickers and has gone dark twice.", priority: "low", status: "done" },
  { title: "Intercom not ringing", description: "Calls from the guard desk do not ring inside the flat.", priority: "medium", status: "open" },
  { title: "Slow shower drain", description: "Water pools around the shower tray after a few minutes.", priority: "medium", status: "done" },
  { title: "Loose window latch", description: "The guest-room window no longer latches securely.", priority: "medium", status: "in_progress" },
  { title: "Low kitchen water pressure", description: "Only the kitchen cold-water line has lost pressure.", priority: "medium", status: "done" },
];

export function buildMaintenance(today: Date, rows: SeedUnit[]): (typeof maintenanceRequests.$inferInsert)[] {
  const candidates = [...rows.filter((unit) => unit.status === "maintenance"), ...rows.filter((unit) => unit.status === "occupied")];
  return repairs.map((repair, index) => ({ ...repair, unitId: candidates[index].id, createdAt: dayOffset(today, -(1 + index * 3)) }));
}

const prospects = [
  ["Simran Kaur", "Is there space for a desk by a window? I work from home three days a week."],
  ["Manav Puri", "Could I see the house on a Saturday morning? We are moving with a small dog."],
  ["Pooja Shetty", "Does the rent include the furniture shown, and is there a separate charge for water?"],
  ["Varun Saxena", "Please let me know if covered parking is assigned to each flat."],
  ["Sonal Sinha", "Is it possible to start the lease around the middle of next month?"],
  ["Farah Ali", "Can I tour a private room and see the shared kitchen after work?"],
  ["Kabir Anand", "We would like to check mobile reception and the fibre connection during a visit."],
  ["Ira D'Souza", "Is the garden enclosed? We'd like to bring our dog if pets are allowed."],
  ["Naveen Babu", "Can you share how much storage is in the studio and confirm if there's a laundry room?"],
] as const;

export function buildInquiries(today: Date, propertyIds: string[]): (typeof inquiries.$inferInsert)[] {
  return prospects.map(([name, message], index) => ({
    ...contact(name, names.length + index), propertyId: propertyIds[index === 8 ? 9 : index], message,
    preferredDate: index % 3 === 0 ? null : dateOnly(dayOffset(today, 3 + index)),
    status: index === 8 ? "closed" : index >= 6 ? "contacted" : "new", createdAt: dayOffset(today, -(1 + index * 2)),
  }));
}
