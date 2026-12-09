CREATE TABLE public.order_references (
  order_number bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  request_token uuid NOT NULL UNIQUE
);
GRANT ALL ON TABLE public.order_references TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.order_references_order_number_seq TO service_role;
ALTER TABLE public.order_references ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role manages order references" ON public.order_references FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE FUNCTION public.reserve_order_reference(p_request_token uuid)
RETURNS bigint
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE reserved_number bigint;
BEGIN
  IF p_request_token IS NULL THEN
    RAISE EXCEPTION 'Checkout request token required';
  END IF;
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_request_token::text, 0));
  SELECT order_number INTO reserved_number FROM public.order_references WHERE request_token = p_request_token;
  IF reserved_number IS NULL THEN
    INSERT INTO public.order_references (request_token) VALUES (p_request_token) RETURNING order_number INTO reserved_number;
  END IF;
  RETURN reserved_number;
END;
$$;
REVOKE ALL ON FUNCTION public.reserve_order_reference(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.reserve_order_reference(uuid) TO anon, authenticated, service_role;
COMMENT ON FUNCTION public.reserve_order_reference(uuid) IS 'Public, narrow checkout reservation API. Returns only the sequence number for the supplied unguessable token. No customer or payment data is stored or exposed.';