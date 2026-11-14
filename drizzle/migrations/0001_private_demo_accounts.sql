CREATE TABLE public.profiles (id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE, full_name text NOT NULL, phone text NOT NULL UNIQUE CHECK(phone ~ '^000000[0-9]{4}$' AND phone <> '0000000000'), balance numeric(14,2) NOT NULL DEFAULT 10000.00 CHECK(balance >= 0), pin_hash text);
GRANT SELECT(id,full_name,phone,balance), UPDATE(full_name) ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY profiles_own_read ON public.profiles FOR SELECT TO authenticated USING(id=auth.uid());
CREATE POLICY profiles_own_name ON public.profiles FOR UPDATE TO authenticated USING(id=auth.uid()) WITH CHECK(id=auth.uid());
CREATE TYPE public.payment_status AS ENUM('pending','completed','declined','expired');
CREATE TABLE public.transactions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), sender_id uuid NOT NULL REFERENCES public.profiles(id), receiver_id uuid REFERENCES public.profiles(id), amount numeric(14,2) NOT NULL CHECK(amount > 0), note text NOT NULL DEFAULT '', status public.payment_status NOT NULL DEFAULT 'pending', otp_code text, created_at timestamptz NOT NULL DEFAULT now(), completed_at timestamptz, receiver_name text NOT NULL DEFAULT '', receiver_address text NOT NULL DEFAULT '', sender_name text NOT NULL DEFAULT '');
GRANT SELECT(id,sender_id,receiver_id,amount,note,status,created_at,completed_at,receiver_name,receiver_address,sender_name) ON public.transactions TO authenticated;
GRANT ALL ON public.transactions TO service_role;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY transactions_participants ON public.transactions FOR SELECT TO authenticated USING(auth.uid()=sender_id OR auth.uid()=receiver_id);
CREATE INDEX transactions_sender ON public.transactions(sender_id,created_at DESC);
CREATE INDEX transactions_receiver ON public.transactions(receiver_id,created_at DESC);
CREATE TABLE public.demo_login_challenges (id uuid PRIMARY KEY, phone text NOT NULL UNIQUE, full_name text NOT NULL, code_hash text NOT NULL, secret_hash text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), expires_at timestamptz NOT NULL, attempts integer NOT NULL DEFAULT 0, consumed boolean NOT NULL DEFAULT false);
GRANT ALL ON public.demo_login_challenges TO service_role;
ALTER TABLE public.demo_login_challenges ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION public.issue_demo_challenge(challenge_id uuid, demo_phone text, demo_name text, otp_hash text, capability_hash text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 PERFORM pg_advisory_xact_lock(hashtext(demo_phone));
 IF EXISTS(SELECT 1 FROM demo_login_challenges WHERE phone=demo_phone AND created_at > now()-interval '30 seconds') THEN RAISE EXCEPTION 'Please wait 30 seconds before requesting another demo code'; END IF;
 INSERT INTO demo_login_challenges(id,phone,full_name,code_hash,secret_hash,expires_at) VALUES(challenge_id,demo_phone,demo_name,otp_hash,capability_hash,now()+interval '5 minutes') ON CONFLICT(phone) DO UPDATE SET id=EXCLUDED.id,full_name=EXCLUDED.full_name,code_hash=EXCLUDED.code_hash,secret_hash=EXCLUDED.secret_hash,created_at=now(),expires_at=EXCLUDED.expires_at,attempts=0,consumed=false;
 END $$;
REVOKE ALL ON FUNCTION public.issue_demo_challenge(uuid,text,text,text,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.issue_demo_challenge(uuid,text,text,text,text) TO service_role;
CREATE FUNCTION public.consume_demo_challenge(challenge_id uuid, otp_hash text, capability_hash text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE c demo_login_challenges; BEGIN
 SELECT * INTO c FROM demo_login_challenges WHERE id=challenge_id FOR UPDATE;
 IF NOT FOUND OR c.consumed OR c.expires_at < now() OR c.attempts >= 5 OR c.secret_hash <> capability_hash THEN RETURN NULL; END IF;
 UPDATE demo_login_challenges SET attempts=attempts+1 WHERE id=challenge_id;
 IF c.code_hash <> otp_hash THEN RETURN NULL; END IF;
 UPDATE demo_login_challenges SET consumed=true WHERE id=challenge_id;
 RETURN jsonb_build_object('phone',c.phone,'full_name',c.full_name);
 END $$;
REVOKE ALL ON FUNCTION public.consume_demo_challenge(uuid,text,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.consume_demo_challenge(uuid,text,text) TO service_role;
CREATE FUNCTION public.create_demo_profile() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 IF NEW.email LIKE '%@phone.paywise.invalid' AND NEW.raw_user_meta_data->>'demo_phone' ~ '^000000[0-9]{4}$' THEN
 INSERT INTO profiles(id,full_name,phone) VALUES(NEW.id,COALESCE(NULLIF(NEW.raw_user_meta_data->>'full_name',''),'Demo user'),NEW.raw_user_meta_data->>'demo_phone');
 END IF; RETURN NEW; END $$;
CREATE TRIGGER create_demo_profile AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.create_demo_profile();
CREATE FUNCTION public.transfer_demo(transaction_id uuid, recipient_address text, requested_name text, amount_paise bigint, payment_note text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE sender profiles; receiver profiles; existing transactions; status_value payment_status; address_phone text; BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in to make a demo payment'; END IF;
 IF amount_paise <= 0 OR amount_paise > 1000000000000 OR length(payment_note)>500 OR length(recipient_address)>254 OR length(requested_name)>120 THEN RAISE EXCEPTION 'Invalid demo payment'; END IF;
 SELECT * INTO sender FROM profiles WHERE id=auth.uid();
 IF NOT FOUND THEN RAISE EXCEPTION 'Demo profile not found'; END IF;
 address_phone := split_part(recipient_address,'@',1);
 IF recipient_address=address_phone OR lower(split_part(recipient_address,'@',2))='paywise.demo' THEN SELECT * INTO receiver FROM profiles WHERE phone=address_phone; END IF;
 IF receiver.id=sender.id THEN RAISE EXCEPTION 'Choose a different demo account'; END IF;
 PERFORM id FROM profiles WHERE id=sender.id OR id=receiver.id ORDER BY id FOR UPDATE;
 SELECT * INTO sender FROM profiles WHERE id=auth.uid();
 SELECT * INTO existing FROM transactions WHERE id=transaction_id;
 IF FOUND THEN
 IF existing.sender_id<>auth.uid() OR existing.receiver_address<>recipient_address OR existing.amount<>amount_paise/100.0 OR existing.note<>payment_note THEN RAISE EXCEPTION 'Transaction reference already used'; END IF;
 RETURN jsonb_build_object('success',existing.status='completed','reference',existing.id,'balance',round(sender.balance*100),'error',CASE WHEN existing.status='declined' THEN 'Payment declined' ELSE NULL END);
 END IF;
 status_value := CASE WHEN receiver.id IS NULL OR sender.balance < amount_paise/100.0 THEN 'declined'::payment_status ELSE 'completed'::payment_status END;
 IF status_value='completed' THEN
 UPDATE profiles SET balance=balance-amount_paise/100.0 WHERE id=sender.id;
 UPDATE profiles SET balance=balance+amount_paise/100.0 WHERE id=receiver.id;
 END IF;
 INSERT INTO transactions(id,sender_id,receiver_id,amount,note,status,completed_at,receiver_name,receiver_address,sender_name) VALUES(transaction_id,sender.id,receiver.id,amount_paise/100.0,payment_note,status_value,CASE WHEN status_value='completed' THEN now() ELSE NULL END,COALESCE(receiver.full_name,NULLIF(requested_name,''),recipient_address),recipient_address,sender.full_name);
 RETURN jsonb_build_object('success',status_value='completed','reference',transaction_id,'balance',round((SELECT balance FROM profiles WHERE id=sender.id)*100),'error',CASE WHEN receiver.id IS NULL THEN 'Recipient is not a registered demo account. No funds moved.' WHEN status_value='declined' THEN 'Insufficient demo balance' ELSE NULL END);
 END $$;
REVOKE ALL ON FUNCTION public.transfer_demo(uuid,text,text,bigint,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.transfer_demo(uuid,text,text,bigint,text) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.pay_demo_wallet(text,uuid,text,text,bigint) FROM anon,authenticated;
REVOKE EXECUTE ON FUNCTION public.read_demo_wallet(text) FROM anon,authenticated;
COMMENT ON TABLE public.demo_wallets IS 'DEPRECATED: replaced by authenticated profiles';
COMMENT ON TABLE public.demo_payments IS 'DEPRECATED: replaced by participant-scoped transactions';