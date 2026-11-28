BEGIN;

ALTER TABLE public.tenants ADD COLUMN IF NOT EXISTS owner_id uuid REFERENCES public.profiles(id);
ALTER TABLE public.tenants ADD COLUMN IF NOT EXISTS archived_at timestamptz;
CREATE INDEX IF NOT EXISTS tenants_owner_idx ON public.tenants (owner_id);

-- A tenant shared by multiple legacy owners, or with no lease, must not be guessed.
WITH owners AS (
  SELECT l.tenant_id, (array_agg(DISTINCT p.owner_id))[1] AS owner_id
  FROM public.leases l JOIN public.units u ON u.id = l.unit_id
  JOIN public.properties p ON p.id = u.property_id
  GROUP BY l.tenant_id HAVING count(DISTINCT p.owner_id) = 1
)
UPDATE public.tenants t SET owner_id = o.owner_id
FROM owners o WHERE t.id = o.tenant_id AND t.owner_id IS NULL;

COMMIT;
