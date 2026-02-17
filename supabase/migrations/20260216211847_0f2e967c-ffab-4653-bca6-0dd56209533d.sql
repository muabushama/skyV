
-- Create orders table
CREATE TABLE public.orders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  address TEXT NOT NULL,
  landmark TEXT,
  package TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'جديد',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Allow anonymous inserts (public form)
CREATE POLICY "Anyone can create orders"
ON public.orders
FOR INSERT
TO anon
WITH CHECK (true);

-- Allow anonymous reads (for admin - we'll add proper auth later)
CREATE POLICY "Anyone can read orders"
ON public.orders
FOR SELECT
TO anon
USING (true);

-- Allow anonymous updates (for admin status changes)
CREATE POLICY "Anyone can update orders"
ON public.orders
FOR UPDATE
TO anon
USING (true)
WITH CHECK (true);
