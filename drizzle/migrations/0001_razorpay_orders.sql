CREATE TABLE public.order_server_tokens (
  label text PRIMARY KEY,
  token_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.order_server_tokens TO service_role;
ALTER TABLE public.order_server_tokens ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.orders (
  id text PRIMARY KEY,
  request_token uuid NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid')),
  customer jsonb NOT NULL,
  items jsonb NOT NULL,
  subtotal numeric(10,2) NOT NULL CHECK (subtotal > 0),
  discount_percent integer NOT NULL CHECK (discount_percent BETWEEN 0 AND 100),
  discount numeric(10,2) NOT NULL CHECK (discount >= 0),
  shipping numeric(10,2) NOT NULL CHECK (shipping >= 0),
  payable numeric(10,2) NOT NULL CHECK (payable > 0),
  amount_paise integer NOT NULL CHECK (amount_paise >= 100),
  currency text NOT NULL DEFAULT 'INR',
  razorpay_order_id text UNIQUE,
  razorpay_payment_id text UNIQUE,
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.orders TO service_role;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
CREATE INDEX orders_status_created_idx ON public.orders (status, created_at DESC);

CREATE FUNCTION public.order_server_token_ok(_token text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT _token IS NOT NULL AND length(_token) >= 32 AND EXISTS (
    SELECT 1 FROM public.order_server_tokens
    WHERE token_hash = encode(sha256(convert_to(_token, 'UTF8')), 'hex')
  );
$$;
REVOKE EXECUTE ON FUNCTION public.order_server_token_ok(text) FROM PUBLIC, anon, authenticated;

CREATE FUNCTION public.register_order_server_token(_label text, _token text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF _label IS NULL OR length(trim(_label)) = 0 OR _token IS NULL OR length(_token) < 32 THEN
    RAISE EXCEPTION 'A label and a token of at least 32 characters are required';
  END IF;
  INSERT INTO public.order_server_tokens (label, token_hash)
  VALUES (trim(_label), encode(sha256(convert_to(_token, 'UTF8')), 'hex'))
  ON CONFLICT (label) DO UPDATE SET token_hash = EXCLUDED.token_hash, created_at = now();
END;
$$;
REVOKE EXECUTE ON FUNCTION public.register_order_server_token(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.register_order_server_token(text, text) TO service_role;

CREATE FUNCTION public.save_pending_order(_server_token text, _order jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE result jsonb;
BEGIN
  IF NOT public.order_server_token_ok(_server_token) THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;
  INSERT INTO public.orders AS o (id, request_token, customer, items, subtotal, discount_percent, discount, shipping, payable, amount_paise)
  VALUES (
    _order->>'id', (_order->>'request_token')::uuid, _order->'customer', _order->'items',
    (_order->>'subtotal')::numeric, (_order->>'discount_percent')::integer, (_order->>'discount')::numeric,
    (_order->>'shipping')::numeric, (_order->>'payable')::numeric, (_order->>'amount_paise')::integer
  )
  ON CONFLICT (id) DO UPDATE SET
    customer = EXCLUDED.customer, items = EXCLUDED.items, subtotal = EXCLUDED.subtotal,
    discount_percent = EXCLUDED.discount_percent, discount = EXCLUDED.discount, shipping = EXCLUDED.shipping,
    payable = EXCLUDED.payable,
    razorpay_order_id = CASE WHEN o.amount_paise = EXCLUDED.amount_paise THEN o.razorpay_order_id ELSE NULL END,
    amount_paise = EXCLUDED.amount_paise, updated_at = now()
  WHERE o.status = 'pending' AND o.request_token = EXCLUDED.request_token
  RETURNING to_jsonb(o.*) INTO result;
  IF result IS NULL THEN
    SELECT to_jsonb(o.*) INTO result FROM public.orders o
    WHERE o.id = _order->>'id' AND o.request_token = (_order->>'request_token')::uuid;
  END IF;
  IF result IS NULL THEN
    RAISE EXCEPTION 'order number already used';
  END IF;
  RETURN result;
END;
$$;

CREATE FUNCTION public.attach_razorpay_order(_server_token text, _order_id text, _razorpay_order_id text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE result jsonb;
BEGIN
  IF NOT public.order_server_token_ok(_server_token) THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;
  UPDATE public.orders o
  SET razorpay_order_id = COALESCE(o.razorpay_order_id, _razorpay_order_id), updated_at = now()
  WHERE o.id = _order_id AND o.status = 'pending';
  SELECT to_jsonb(o.*) INTO result FROM public.orders o WHERE o.id = _order_id;
  RETURN result;
END;
$$;

CREATE FUNCTION public.get_order_for_server(_server_token text, _order_id text DEFAULT NULL, _razorpay_order_id text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE result jsonb;
BEGIN
  IF NOT public.order_server_token_ok(_server_token) THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;
  IF _order_id IS NOT NULL THEN
    SELECT to_jsonb(o.*) INTO result FROM public.orders o WHERE o.id = _order_id;
  ELSIF _razorpay_order_id IS NOT NULL THEN
    SELECT to_jsonb(o.*) INTO result FROM public.orders o WHERE o.razorpay_order_id = _razorpay_order_id;
  END IF;
  RETURN result;
END;
$$;

CREATE FUNCTION public.mark_order_paid(_server_token text, _order_id text, _razorpay_order_id text, _razorpay_payment_id text, _amount_paise integer)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE changed integer;
BEGIN
  IF NOT public.order_server_token_ok(_server_token) THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;
  UPDATE public.orders o
  SET status = 'paid', razorpay_payment_id = _razorpay_payment_id, paid_at = now(), updated_at = now()
  WHERE o.id = _order_id AND o.status = 'pending'
    AND o.razorpay_order_id = _razorpay_order_id AND o.amount_paise = _amount_paise;
  GET DIAGNOSTICS changed = ROW_COUNT;
  RETURN changed = 1;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.save_pending_order(text, jsonb) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.attach_razorpay_order(text, text, text) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.get_order_for_server(text, text, text) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.mark_order_paid(text, text, text, text, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.save_pending_order(text, jsonb) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.attach_razorpay_order(text, text, text) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_order_for_server(text, text, text) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.mark_order_paid(text, text, text, text, integer) TO anon, authenticated, service_role;