REVOKE EXECUTE ON FUNCTION public.place_order(JSONB, TEXT, TEXT, TEXT) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.place_order_for_user(
  _user_id UUID,
  _items JSONB,
  _payment_method TEXT,
  _delivery_name TEXT,
  _delivery_address TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  order_id UUID := gen_random_uuid();
  customer_name TEXT := '';
  name_prefix TEXT := '';
  order_number TEXT := '';
  item JSONB;
  book_row public.books%ROWTYPE;
  book_id_value BIGINT;
  quantity_value INTEGER;
  calculated_total NUMERIC(10,2) := 0;
  tracking_number TEXT := 'TRK-' || upper(substr(replace(order_id::text, '-', ''), 1, 10));
  random_digits TEXT := lpad(floor(random() * 10000)::text, 4, '0');
  payment_status TEXT := 'demo_recorded';
BEGIN
  IF _user_id IS NULL THEN RAISE EXCEPTION 'A signed-in customer is required'; END IF;
  IF jsonb_typeof(_items) <> 'array' OR jsonb_array_length(_items) = 0 THEN RAISE EXCEPTION 'Your cart is empty'; END IF;
  IF length(trim(_delivery_name)) = 0 OR length(trim(_delivery_address)) = 0 THEN RAISE EXCEPTION 'Delivery details are required'; END IF;
  IF _payment_method NOT IN ('Cash on Delivery', 'UPI', 'Card') THEN RAISE EXCEPTION 'Unsupported payment method'; END IF;

  -- Get customer name from profiles table
  SELECT name INTO customer_name FROM public.profiles WHERE id = _user_id;
  
  -- Generate name prefix (first 4 characters, uppercase)
  name_prefix := upper(substr(replace(trim(customer_name), ' ', ''), 1, 4));
  IF length(name_prefix) < 4 THEN
    name_prefix := upper(substr(name_prefix || 'XXXX', 1, 4));
  END IF;
  
  -- Generate order number: NAME-DDYY-RANDOM
  order_number := name_prefix || '-' || to_char(now(), 'DDYY') || '-' || random_digits;

  INSERT INTO public.orders (id, user_id, order_number, payment_method, delivery_name, delivery_address)
  VALUES (order_id, _user_id, order_number, trim(_payment_method), trim(_delivery_name), trim(_delivery_address));

  FOR item IN SELECT value FROM jsonb_array_elements(_items)
  LOOP
    book_id_value := (item->>'book_id')::BIGINT;
    quantity_value := (item->>'quantity')::INTEGER;
    IF quantity_value IS NULL OR quantity_value < 1 THEN RAISE EXCEPTION 'Invalid quantity'; END IF;

    SELECT * INTO book_row FROM public.books WHERE id = book_id_value FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'Book not found'; END IF;
    IF book_row.stock < quantity_value THEN RAISE EXCEPTION 'Not enough stock for %', book_row.title; END IF;

    UPDATE public.books SET stock = stock - quantity_value WHERE id = book_id_value;
    UPDATE public.inventory
      SET quantity_on_hand = GREATEST(0, quantity_on_hand - quantity_value)
      WHERE book_id = book_id_value;
    INSERT INTO public.order_items (order_id, book_id, title, quantity, unit_price)
    VALUES (order_id, book_row.id, book_row.title, quantity_value, book_row.price);
    calculated_total := calculated_total + (book_row.price * quantity_value);
  END LOOP;

  UPDATE public.orders SET total = calculated_total WHERE id = order_id;
  
  -- Set payment status based on payment method
  IF trim(_payment_method) = 'Cash on Delivery' THEN
    payment_status := 'Pending';
  ELSE
    payment_status := 'demo_recorded';
  END IF;
  
  INSERT INTO public.payments (order_id, user_id, method, status, amount, reference)
  VALUES (order_id, _user_id, trim(_payment_method), payment_status, calculated_total, 'DEMO-' || upper(substr(replace(order_id::text, '-', ''), 1, 8)));
  INSERT INTO public.deliveries (order_id, user_id, recipient_name, address, status, tracking_number, estimated_delivery)
  VALUES (order_id, _user_id, trim(_delivery_name), trim(_delivery_address), 'order_placed', tracking_number, current_date + 7);
  RETURN jsonb_build_object('id', order_id, 'order_number', order_number, 'total', calculated_total, 'payment_status', payment_status, 'delivery_status', 'order_placed', 'tracking_number', tracking_number);
END;
$$;
REVOKE EXECUTE ON FUNCTION public.place_order_for_user(UUID, JSONB, TEXT, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.place_order_for_user(UUID, JSONB, TEXT, TEXT, TEXT) TO authenticated, service_role;