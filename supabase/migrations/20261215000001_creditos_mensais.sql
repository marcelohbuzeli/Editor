-- Créditos de IA por mês: o plano anual libera uma cota mensal (ex.: 25/mês = 300/ano).
-- A cota do mês NÃO acumula: todo mês volta para o valor do plano. Pacotes avulsos ficam em `creditos` e não vencem.
-- Gasto: primeiro a cota do mês, depois os avulsos.
alter table public.perfis add column if not exists creditos_mes integer not null default 0 check (creditos_mes >= 0);
alter table public.perfis add column if not exists mensal integer not null default 0 check (mensal >= 0);  -- cota por mês do plano
alter table public.perfis add column if not exists recarga_em timestamptz;   -- próxima recarga da cota
alter table public.perfis add column if not exists vence_em timestamptz;     -- fim do período pago (anual/mensal)

-- recarrega a cota do mês do usuário logado, se já passou a data e o plano ainda vale; devolve o saldo total
create or replace function public.recarregar_creditos() returns integer
language plpgsql security definer set search_path = public as $$
declare p public.perfis; prox timestamptz;
begin
  if auth.uid() is null then raise exception 'sem_login' using errcode = '28000'; end if;
  select * into p from public.perfis where id = auth.uid() for update;
  if not found then return 0; end if;
  if p.status = 'ativo' and p.mensal > 0 and p.recarga_em is not null and p.recarga_em <= now()
     and (p.vence_em is null or p.recarga_em < p.vence_em) then
    prox := p.recarga_em;
    while prox <= now() loop prox := prox + interval '1 month'; end loop;
    update public.perfis set creditos_mes = p.mensal, recarga_em = prox where id = p.id
      returning * into p;
  end if;
  -- período vencido: a cota do mês some (os avulsos ficam)
  if p.vence_em is not null and p.vence_em < now() and p.creditos_mes > 0 then
    update public.perfis set creditos_mes = 0 where id = p.id returning * into p;
  end if;
  return p.creditos + p.creditos_mes;
end $$;
revoke execute on function public.recarregar_creditos() from public, anon;
grant execute on function public.recarregar_creditos() to authenticated;

create or replace function public.gastar_creditos(qtd integer) returns integer
language plpgsql security definer set search_path = public as $$
declare saldo integer;
begin
  if auth.uid() is null then raise exception 'sem_login' using errcode = '28000'; end if;
  if qtd is null or qtd <= 0 or qtd > 100 then raise exception 'quantidade_invalida' using errcode = '22023'; end if;
  update public.perfis
     set creditos = creditos - greatest(0, qtd - creditos_mes),
         creditos_mes = creditos_mes - least(qtd, creditos_mes)
   where id = auth.uid() and status = 'ativo' and creditos + creditos_mes >= qtd
   returning creditos + creditos_mes into saldo;
  if saldo is null then raise exception 'creditos_insuficientes' using errcode = 'P0001'; end if;
  return saldo;
end $$;
revoke execute on function public.gastar_creditos(integer) from public, anon;
grant execute on function public.gastar_creditos(integer) to authenticated;
