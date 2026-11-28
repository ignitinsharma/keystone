import "server-only";
import { and, asc, desc, eq, ne, sql } from "drizzle-orm";
import { requireManager } from "@/lib/auth/require-manager";
import { getDb } from "../client";
import { inquiries, leases, maintenanceRequests, properties, rentPayments, tenants, units } from "../schema";

const today = sql`(now() AT TIME ZONE 'Asia/Kolkata')::date`;
const month = sql`date_trunc('month', now() AT TIME ZONE 'Asia/Kolkata')`;
const paidLocal = sql`(${rentPayments.paidAt} AT TIME ZONE 'Asia/Kolkata')`;

export async function getManagerKpis() {
  const { id } = await requireManager();
  const db = getDb();
  const [result] = await db.execute<{ units: number; occupied: number; revenue: number; overdue: number; overdue_count: number; maintenance: number; inquiries: number }>(sql`
    WITH owner_properties AS (SELECT id, status FROM properties WHERE owner_id = ${id}),
    owner_units AS (SELECT u.id, u.status, p.status AS property_status FROM units u JOIN owner_properties p ON u.property_id = p.id),
    payments AS (SELECT rp.* FROM rent_payments rp JOIN leases l ON rp.lease_id = l.id JOIN owner_units u ON l.unit_id = u.id)
    SELECT (SELECT count(*)::int FROM owner_units WHERE property_status <> 'draft') AS units,
      (SELECT count(*)::int FROM owner_units WHERE property_status <> 'draft' AND status = 'occupied') AS occupied,
      (SELECT coalesce(sum(amount),0)::float8 FROM payments WHERE status = 'paid' AND paid_at AT TIME ZONE 'Asia/Kolkata' >= ${month} AND paid_at AT TIME ZONE 'Asia/Kolkata' < ${month} + interval '1 month') AS revenue,
      (SELECT coalesce(sum(amount),0)::float8 FROM payments WHERE status = 'overdue') AS overdue,
      (SELECT count(*)::int FROM payments WHERE status = 'overdue') AS overdue_count,
      (SELECT count(*)::int FROM ${maintenanceRequests} m JOIN owner_units u ON m.unit_id = u.id WHERE m.status IN ('open','in_progress')) AS maintenance,
      (SELECT count(*)::int FROM ${inquiries} i JOIN owner_properties p ON i.property_id = p.id WHERE i.status = 'new') AS inquiries
  `);
  return result;
}

export async function getRevenueHistory() {
  const { id } = await requireManager();
  return getDb().execute<{ month: string; amount: number }>(sql`
    WITH months AS (SELECT generate_series(${month} - interval '5 months', ${month}, interval '1 month') AS start),
    paid AS (SELECT date_trunc('month', ${paidLocal}) AS start, sum(${rentPayments.amount}) AS amount FROM ${rentPayments}
      JOIN ${leases} ON ${rentPayments.leaseId} = ${leases.id} JOIN ${units} ON ${leases.unitId} = ${units.id}
      JOIN ${properties} ON ${units.propertyId} = ${properties.id} WHERE ${properties.ownerId} = ${id} AND ${rentPayments.status} = 'paid'
      AND ${paidLocal} >= ${month} - interval '5 months' GROUP BY 1)
    SELECT to_char(months.start, 'Mon YYYY') AS month, coalesce(paid.amount,0)::float8 AS amount
    FROM months LEFT JOIN paid USING(start) ORDER BY months.start
  `);
}

export async function getOverduePayments() {
  const { id } = await requireManager();
  return getDb().select({ id: rentPayments.id, name: tenants.name, property: properties.title, unit: units.label, amount: rentPayments.amount,
    days: sql<number>`greatest(0, ${today} - ${rentPayments.dueDate})` }).from(rentPayments)
    .innerJoin(leases, eq(rentPayments.leaseId, leases.id)).innerJoin(tenants, eq(leases.tenantId, tenants.id))
    .innerJoin(units, eq(leases.unitId, units.id)).innerJoin(properties, eq(units.propertyId, properties.id))
    .where(and(eq(properties.ownerId, id), eq(rentPayments.status, "overdue"))).orderBy(asc(rentPayments.dueDate), asc(rentPayments.id)).limit(5);
}

export async function getRecentInquiries() {
  const { id } = await requireManager();
  return getDb().select({ id: inquiries.id, name: inquiries.name, property: properties.title, status: inquiries.status })
    .from(inquiries).innerJoin(properties, eq(inquiries.propertyId, properties.id))
    .where(and(eq(properties.ownerId, id), ne(inquiries.name, ""))).orderBy(desc(inquiries.createdAt), desc(inquiries.id)).limit(5);
}
