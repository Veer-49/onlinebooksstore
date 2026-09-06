ALTER TABLE public.books
  ADD COLUMN IF NOT EXISTS isbn TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS publisher TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS publication_date DATE;

ALTER TABLE public.authors
  ADD COLUMN IF NOT EXISTS bio TEXT NOT NULL DEFAULT '';

ALTER TABLE public.categories
  ADD COLUMN IF NOT EXISTS description TEXT NOT NULL DEFAULT '';

CREATE TABLE public.shopping_carts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.shopping_carts TO authenticated;
GRANT ALL ON public.shopping_carts TO service_role;
ALTER TABLE public.shopping_carts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Customers can manage their own carts" ON public.shopping_carts
  FOR ALL TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'))
  WITH CHECK (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cart_id UUID NOT NULL REFERENCES public.shopping_carts(id) ON DELETE CASCADE,
  book_id BIGINT NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (cart_id, book_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.cart_items TO authenticated;
GRANT ALL ON public.cart_items TO service_role;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Customers can manage their own cart items" ON public.cart_items
  FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.shopping_carts
    WHERE shopping_carts.id = cart_items.cart_id
      AND (shopping_carts.user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'))
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.shopping_carts
    WHERE shopping_carts.id = cart_items.cart_id
      AND (shopping_carts.user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'))
  ));

CREATE TABLE public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL UNIQUE REFERENCES public.orders(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  method TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'demo_recorded',
  amount NUMERIC(10,2) NOT NULL DEFAULT 0,
  reference TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.payments TO authenticated;
GRANT ALL ON public.payments TO service_role;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Customers can view their own payments" ON public.payments
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can manage payments" ON public.payments
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.deliveries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL UNIQUE REFERENCES public.orders(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  recipient_name TEXT NOT NULL,
  address TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'order_placed',
  tracking_number TEXT NOT NULL DEFAULT '',
  estimated_delivery DATE,
  shipped_at TIMESTAMPTZ,
  delivered_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.deliveries TO authenticated;
GRANT ALL ON public.deliveries TO service_role;
ALTER TABLE public.deliveries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Customers can view their own deliveries" ON public.deliveries
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can manage deliveries" ON public.deliveries
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.inventory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  book_id BIGINT NOT NULL UNIQUE REFERENCES public.books(id) ON DELETE CASCADE,
  quantity_on_hand INTEGER NOT NULL DEFAULT 0 CHECK (quantity_on_hand >= 0),
  reserved_quantity INTEGER NOT NULL DEFAULT 0 CHECK (reserved_quantity >= 0),
  reorder_level INTEGER NOT NULL DEFAULT 5 CHECK (reorder_level >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.inventory TO authenticated;
GRANT ALL ON public.inventory TO service_role;
ALTER TABLE public.inventory ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can manage inventory" ON public.inventory
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
CREATE POLICY "Users can view their own profile" ON public.profiles
  FOR SELECT TO authenticated
  USING (auth.uid() = id OR public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER update_shopping_carts_updated_at BEFORE UPDATE ON public.shopping_carts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_cart_items_updated_at BEFORE UPDATE ON public.cart_items FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_payments_updated_at BEFORE UPDATE ON public.payments FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_deliveries_updated_at BEFORE UPDATE ON public.deliveries FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_inventory_updated_at BEFORE UPDATE ON public.inventory FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.inventory (book_id, quantity_on_hand)
SELECT id, stock FROM public.books
ON CONFLICT (book_id) DO UPDATE SET quantity_on_hand = EXCLUDED.quantity_on_hand;

INSERT INTO public.authors (id, name) VALUES
  (7, 'Cal Newport'), (8, 'Matt Haig'), (9, 'James Clear'), (10, 'Carl Sagan'),
  (11, 'Paulo Coelho'), (12, 'Daniel Kahneman'), (13, 'Yuval Noah Harari'),
  (14, 'Eckhart Tolle'), (15, 'Rupi Kaur')
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.categories (id, name) VALUES
  (7, 'Technology'), (8, 'Personal Development')
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.books (id, title, author_id, category_id, price, stock, description, cover, rating, isbn, publisher, publication_date) VALUES
  (1, 'The Quiet Archive', 1, 1, 18.50, 12, 'A tender novel about memory, family, and the stories we keep in ordinary places.', 'cover-red', 4.80, '978-0-123456-78-9', 'Quiet Press', '2024-03-15'),
  (2, 'Field Notes for Tomorrow', 2, 2, 24.00, 7, 'A practical and optimistic collection of ideas for building a more thoughtful future.', 'cover-moss', 4.60, '978-0-987654-32-1', 'Future Books', '2024-01-20'),
  (3, 'An Atlas of Small Stars', 3, 3, 21.75, 0, 'A visual guide to the night sky, full of approachable science and wonder.', 'cover-ink', 4.90, '978-1-234567-89-0', 'Starlight Publishing', '2024-05-10'),
  (4, 'The Art of Starting', 4, 4, 16.00, 18, 'Clear, encouraging lessons for turning a good idea into a first useful step.', 'cover-sky', 4.50, '978-0-555555-55-5', 'Start Press', '2023-11-30'),
  (5, 'Garden After Rain', 5, 5, 14.25, 4, 'Short poems about growth, weather, and the quiet bravery of beginning again.', 'cover-sun', 4.70, '978-0-777777-77-7', 'Garden Poetry', '2024-02-28'),
  (6, 'A Beginner''s Kitchen', 6, 6, 29.00, 9, 'Simple recipes and kitchen confidence for busy people cooking at home.', 'cover-paper', 4.40, '978-0-999999-99-9', 'Cook Books Ltd', '2024-04-05'),
  (7, 'Digital Minimalism', 7, 2, 22.50, 15, 'A philosophy of technology use in a digital age that promotes focus and deep work.', 'cover-red', 4.70, '978-0-525-55372-9', 'Portfolio', '2024-01-15'),
  (8, 'The Midnight Library', 8, 1, 19.99, 8, 'A dazzling novel about all the choices that go into a life well lived.', 'cover-moss', 4.60, '978-0-525-55947-4', 'Viking', '2024-03-01'),
  (9, 'Atomic Habits', 9, 4, 17.50, 20, 'An easy and proven way to build good habits and break bad ones.', 'cover-ink', 4.90, '978-0-7352-1129-2', 'Avery', '2023-12-10'),
  (10, 'Cosmos', 10, 3, 25.00, 5, 'A journey through the universe that explores the connection between humanity and the cosmos.', 'cover-sky', 4.80, '978-0-345-39180-3', 'Ballantine Books', '2024-02-20'),
  (11, 'The Alchemist', 11, 1, 15.50, 12, 'A magical story about following your dreams and listening to your heart.', 'cover-sun', 4.50, '978-0-06-231500-7', 'HarperOne', '2024-01-25'),
  (12, 'Thinking, Fast and Slow', 12, 3, 28.00, 6, 'A groundbreaking tour of the mind that explains the two systems that drive the way we think.', 'cover-paper', 4.70, '978-0-374-53355-5', 'Farrar, Straus and Giroux', '2024-04-15'),
  (13, 'Sapiens', 13, 2, 23.50, 10, 'A brief history of humankind that explores how biology and history have defined us.', 'cover-red', 4.80, '978-0-06-231609-7', 'Harper', '2024-03-05'),
  (14, 'The Power of Now', 14, 6, 16.99, 14, 'A guide to spiritual enlightenment that teaches living in the present moment.', 'cover-moss', 4.60, '978-1-57731-480-6', 'New World Library', '2024-02-10'),
  (15, 'Deep Work', 7, 4, 18.99, 11, 'Rules for focused success in a distracted world that emphasizes the value of deep work.', 'cover-ink', 4.70, '978-0-316-53825-0', 'Grand Central Publishing', '2024-01-30'),
  (16, 'Milk and Honey', 15, 5, 13.50, 7, 'A collection of poetry about love, loss, trauma, abuse, healing, and femininity.', 'cover-sky', 4.40, '978-1-250-11586-9', 'Andrews McMeel Publishing', '2024-03-20')
ON CONFLICT (id) DO UPDATE SET
  isbn = EXCLUDED.isbn,
  publisher = EXCLUDED.publisher,
  publication_date = EXCLUDED.publication_date;
SELECT setval('public.authors_id_seq', GREATEST((SELECT max(id) FROM public.authors), 15), true);
SELECT setval('public.categories_id_seq', GREATEST((SELECT max(id) FROM public.categories), 8), true);
SELECT setval('public.books_id_seq', GREATEST((SELECT max(id) FROM public.books), 16), true);
INSERT INTO public.inventory (book_id, quantity_on_hand)
SELECT id, stock FROM public.books
ON CONFLICT (book_id) DO UPDATE SET quantity_on_hand = EXCLUDED.quantity_on_hand;

CREATE OR REPLACE FUNCTION public.place_order(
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
  current_user_id UUID := auth.uid();
  order_id UUID := gen_random_uuid();
  order_number TEXT := 'BR-' || to_char(now(), 'YYYY') || '-' || upper(substr(replace(order_id::text, '-', ''), 1, 6));
  item JSONB;
  book_row public.books%ROWTYPE;
  book_id_value BIGINT;
  quantity_value INTEGER;
  calculated_total NUMERIC(10,2) := 0;
  tracking_number TEXT := 'TRK-' || upper(substr(replace(order_id::text, '-', ''), 1, 10));
BEGIN
  IF current_user_id IS NULL THEN RAISE EXCEPTION 'Sign in is required to place an order'; END IF;
  IF jsonb_typeof(_items) <> 'array' OR jsonb_array_length(_items) = 0 THEN RAISE EXCEPTION 'Your cart is empty'; END IF;
  IF length(trim(_delivery_name)) = 0 OR length(trim(_delivery_address)) = 0 THEN RAISE EXCEPTION 'Delivery details are required'; END IF;
  IF _payment_method NOT IN ('Cash on Delivery', 'UPI', 'Card') THEN RAISE EXCEPTION 'Unsupported payment method'; END IF;

  INSERT INTO public.orders (id, user_id, order_number, payment_method, delivery_name, delivery_address)
  VALUES (order_id, current_user_id, order_number, trim(_payment_method), trim(_delivery_name), trim(_delivery_address));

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
  INSERT INTO public.payments (order_id, user_id, method, status, amount, reference)
  VALUES (order_id, current_user_id, trim(_payment_method), 'demo_recorded', calculated_total, 'DEMO-' || upper(substr(replace(order_id::text, '-', ''), 1, 8)));
  INSERT INTO public.deliveries (order_id, user_id, recipient_name, address, status, tracking_number, estimated_delivery)
  VALUES (order_id, current_user_id, trim(_delivery_name), trim(_delivery_address), 'order_placed', tracking_number, current_date + 7);
  RETURN jsonb_build_object('id', order_id, 'order_number', order_number, 'total', calculated_total, 'payment_status', 'demo_recorded', 'delivery_status', 'order_placed', 'tracking_number', tracking_number);
END;
$$;
REVOKE EXECUTE ON FUNCTION public.place_order(JSONB, TEXT, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.place_order(JSONB, TEXT, TEXT, TEXT) TO authenticated;