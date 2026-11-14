REVOKE ALL ON TABLE public.profiles FROM anon, authenticated;
GRANT SELECT(id,full_name,phone,balance), UPDATE(full_name) ON public.profiles TO authenticated;
REVOKE ALL ON TABLE public.transactions FROM anon, authenticated;
GRANT SELECT(id,sender_id,receiver_id,amount,note,status,created_at,completed_at,receiver_name,receiver_address,sender_name) ON public.transactions TO authenticated;
REVOKE ALL ON TABLE public.demo_login_challenges FROM anon, authenticated;
REVOKE ALL ON TABLE public.demo_wallets,public.demo_payments FROM anon,authenticated;