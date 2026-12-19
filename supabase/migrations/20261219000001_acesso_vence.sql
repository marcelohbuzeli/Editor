-- O acesso aos projetos termina quando o período pago termina (vence_em já inclui 3 dias de folga).
-- Contas sem vence_em (as do dono e as de teste) continuam sem prazo.
create or replace function public.tem_acesso() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.perfis where id = auth.uid() and status = 'ativo' and (vence_em is null or vence_em > now()));
$$;
