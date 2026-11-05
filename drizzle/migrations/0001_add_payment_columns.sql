ALTER TABLE public.orders
  ADD COLUMN payment_method text NOT NULL DEFAULT 'cod',
  ADD COLUMN payment_status text NOT NULL DEFAULT 'unpaid',
  ADD COLUMN razorpay_order_id text,
  ADD COLUMN razorpay_payment_id text;