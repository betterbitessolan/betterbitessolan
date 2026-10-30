CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  customer_name text NOT NULL,
  phone text NOT NULL,
  address text NOT NULL,
  note text NOT NULL DEFAULT '',
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  total integer NOT NULL DEFAULT 0,
  ai_status text NOT NULL DEFAULT 'pending',
  delivery_area text,
  ai_issues text[] NOT NULL DEFAULT '{}',
  ai_summary text,
  needs_attention boolean NOT NULL DEFAULT false,
  staff_confirmed boolean NOT NULL DEFAULT false,
  staff_note text,
  confirmed_at timestamptz
);
GRANT ALL ON public.orders TO service_role;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
-- No public policies: orders are read/written only by the server on behalf of staff.