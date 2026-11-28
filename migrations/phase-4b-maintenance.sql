ALTER TABLE public.maintenance_requests ADD COLUMN IF NOT EXISTS completed_at timestamptz;
