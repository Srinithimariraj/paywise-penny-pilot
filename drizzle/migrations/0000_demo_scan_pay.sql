CREATE TABLE public.demo_wallets (token_hash text PRIMARY KEY, balance_paise bigint NOT NULL DEFAULT 2545000 CHECK (balance_paise >= 0));
GRANT ALL ON public.demo_wallets TO service_role;
ALTER TABLE public.demo_wallets ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.demo_payments (reference uuid PRIMARY KEY, token_hash text NOT NULL REFERENCES public.demo_wallets(token_hash), name text NOT NULL, upi_id text NOT NULL, amount_paise bigint NOT NULL CHECK (amount_paise > 0), created_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.demo_payments TO service_role;
ALTER TABLE public.demo_payments ENABLE ROW LEVEL SECURITY;
CREATE INDEX demo_payments_wallet ON public.demo_payments(token_hash, created_at DESC);
CREATE FUNCTION public.read_demo_wallet(wallet_token text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE h text;
BEGIN
 IF wallet_token !~ '^[0-9a-f]{64}$' THEN RAISE EXCEPTION 'Invalid demo wallet'; END IF;
 h := encode(sha256(wallet_token::bytea), 'hex');
 RETURN jsonb_build_object('balance', COALESCE((SELECT balance_paise FROM demo_wallets WHERE token_hash=h),2545000), 'payments', COALESCE((SELECT jsonb_agg(row_to_json(p)) FROM (SELECT reference,name,upi_id,amount_paise,created_at FROM demo_payments WHERE token_hash=h ORDER BY created_at DESC) p),'[]'::jsonb));
END $$;
REVOKE ALL ON FUNCTION public.read_demo_wallet(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.read_demo_wallet(text) TO anon, authenticated, service_role;
CREATE FUNCTION public.pay_demo_wallet(wallet_token text, payment_reference uuid, payee_name text, payee_upi text, paise bigint) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE h text; b bigint; existing demo_payments;
BEGIN
 IF wallet_token !~ '^[0-9a-f]{64}$' OR paise <= 0 OR paise > 2545000 OR length(payee_name) NOT BETWEEN 1 AND 120 OR payee_upi !~ '^[A-Za-z0-9._-]+@[A-Za-z0-9.-]+$' THEN RAISE EXCEPTION 'Invalid demo payment'; END IF;
 h := encode(sha256(wallet_token::bytea),'hex');
 INSERT INTO demo_wallets(token_hash) VALUES(h) ON CONFLICT DO NOTHING;
 SELECT balance_paise INTO b FROM demo_wallets WHERE token_hash=h FOR UPDATE;
 SELECT * INTO existing FROM demo_payments WHERE reference=payment_reference;
 IF FOUND THEN
 IF existing.token_hash <> h OR existing.amount_paise <> paise OR existing.upi_id <> payee_upi OR existing.name <> payee_name THEN RAISE EXCEPTION 'Reference already used'; END IF;
 RETURN jsonb_build_object('success',true,'reference',payment_reference,'balance',b);
 END IF;
 IF b < paise THEN RETURN jsonb_build_object('success',false,'reference',payment_reference,'balance',b,'error','Insufficient demo balance'); END IF;
 UPDATE demo_wallets SET balance_paise=balance_paise-paise WHERE token_hash=h;
 INSERT INTO demo_payments(reference,token_hash,name,upi_id,amount_paise) VALUES(payment_reference,h,payee_name,payee_upi,paise);
 RETURN jsonb_build_object('success',true,'reference',payment_reference,'balance',b-paise);
END $$;
REVOKE ALL ON FUNCTION public.pay_demo_wallet(text,uuid,text,text,bigint) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.pay_demo_wallet(text,uuid,text,text,bigint) TO anon,authenticated,service_role;