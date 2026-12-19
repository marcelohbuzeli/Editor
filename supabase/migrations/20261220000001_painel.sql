-- Painel do cliente (marcelohbuzeli.com.br/painel): acesso por produto, briefing, conteúdos, Farol, Radar e suporte.
-- Só acrescenta: nada do que existe é apagado. O servidor (função painel) grava; o cliente lê só o que é dele.

-- ---------- acesso por produto ----------
create table if not exists public.acessos (
  user_id uuid not null references auth.users (id) on delete cascade,
  produto text not null check (produto in ('time','editor','social','farol','radar','revelar')),
  status text not null default 'ativo' check (status in ('ativo','bloqueado')),
  vence_em timestamptz,
  order_id text,
  -- cota de créditos do Social Media avulso (o time usa a cota de perfis)
  mensal integer not null default 0 check (mensal >= 0),
  creditos_mes integer not null default 0 check (creditos_mes >= 0),
  recarga_em timestamptz,
  criado_em timestamptz not null default now(),
  primary key (user_id, produto)
);
alter table public.acessos enable row level security;
revoke all on public.acessos from anon, authenticated;
grant select on public.acessos to authenticated;
drop policy if exists "acessos: ler o próprio" on public.acessos;
create policy "acessos: ler o próprio" on public.acessos for select to authenticated using (user_id = auth.uid());

-- Conta criada por compra de outro produto não abre o Meu Editor. Contas de antes continuam iguais (false).
alter table public.perfis add column if not exists sem_editor boolean not null default false;
create or replace function public.tem_acesso() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.perfis where id = auth.uid() and status = 'ativo' and not sem_editor and (vence_em is null or vence_em > now()));
$$;

-- produtos liberados agora (o plano "todos" de perfis é o time completo)
create or replace function public.produtos_de(p_user uuid) returns text[]
language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(distinct x), '{}') from (
    select unnest(case when a.produto = 'time' then array['social','editor','farol','radar','revelar'] else array[a.produto] end) x
      from public.acessos a where a.user_id = p_user and a.status = 'ativo' and (a.vence_em is null or a.vence_em > now())
    union all
    select unnest(case when p.plano = 'todos' then array['social','editor','farol','radar','revelar'] else array['editor'] end)
      from public.perfis p where p.id = p_user and p.status = 'ativo' and not p.sem_editor and (p.vence_em is null or p.vence_em > now())
  ) t;
$$;
revoke execute on function public.produtos_de(uuid) from public, anon, authenticated;
grant execute on function public.produtos_de(uuid) to service_role;
create or replace function public.meus_produtos() returns text[]
language sql stable security definer set search_path = public as $$ select public.produtos_de(auth.uid()) $$;
revoke execute on function public.meus_produtos() from public, anon;
grant execute on function public.meus_produtos() to authenticated;

-- ---------- créditos do painel (só o servidor chama) ----------
-- Saldo = cota do Social avulso + cota do mês do plano + pacotes comprados. Recarrega as cotas vencidas antes.
create or replace function public.painel_saldo(p_user uuid) returns integer
language plpgsql security definer set search_path = public as $$
declare a public.acessos; p public.perfis; prox timestamptz; s integer := 0;
begin
  select * into p from public.perfis where id = p_user for update;
  if not found then return 0; end if;
  if p.status = 'ativo' and p.mensal > 0 and p.recarga_em <= now() and (p.vence_em is null or p.recarga_em < p.vence_em) then
    prox := p.recarga_em; while prox <= now() loop prox := prox + interval '1 month'; end loop;
    update public.perfis set creditos_mes = mensal, recarga_em = prox where id = p_user returning * into p;
  end if;
  if p.vence_em is not null and p.vence_em < now() and p.creditos_mes > 0 then
    update public.perfis set creditos_mes = 0 where id = p_user returning * into p;
  end if;
  if p.status = 'ativo' then s := p.creditos + p.creditos_mes; end if;
  select * into a from public.acessos where user_id = p_user and produto = 'social' for update;
  if found and a.status = 'ativo' and (a.vence_em is null or a.vence_em > now()) then
    if a.mensal > 0 and a.recarga_em <= now() then
      prox := a.recarga_em; while prox <= now() loop prox := prox + interval '1 month'; end loop;
      update public.acessos set creditos_mes = mensal, recarga_em = prox where user_id = p_user and produto = 'social' returning * into a;
    end if;
    s := s + a.creditos_mes;
  end if;
  return s;
end $$;

-- Reserva ANTES de chamar a IA (dois pedidos ao mesmo tempo não passam do saldo). Devolve de onde saiu, para estornar.
create or replace function public.painel_gastar(p_user uuid, qtd integer) returns jsonb
language plpgsql security definer set search_path = public as $$
declare s integer; a integer := 0; m integer := 0; v integer := 0; r integer := qtd;
begin
  if qtd is null or qtd < 1 or qtd > 100 then raise exception 'quantidade_invalida'; end if;
  s := public.painel_saldo(p_user);
  if s < qtd then return jsonb_build_object('ok', false, 'saldo', s); end if;
  select least(r, creditos_mes) into a from public.acessos where user_id = p_user and produto = 'social' and status = 'ativo' and (vence_em is null or vence_em > now());
  a := coalesce(a, 0); r := r - a;
  select least(r, creditos_mes) into m from public.perfis where id = p_user; r := r - m; v := r;
  if a > 0 then update public.acessos set creditos_mes = creditos_mes - a where user_id = p_user and produto = 'social'; end if;
  update public.perfis set creditos_mes = creditos_mes - m, creditos = creditos - v where id = p_user;
  return jsonb_build_object('ok', true, 'saldo', s - qtd, 'social', a, 'mes', m, 'avulso', v);
end $$;
create or replace function public.painel_estornar(p_user uuid, r jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  update public.acessos set creditos_mes = creditos_mes + coalesce((r->>'social')::int, 0) where user_id = p_user and produto = 'social';
  update public.perfis set creditos_mes = creditos_mes + coalesce((r->>'mes')::int, 0), creditos = creditos + coalesce((r->>'avulso')::int, 0) where id = p_user;
end $$;
revoke execute on function public.painel_saldo(uuid), public.painel_gastar(uuid, integer), public.painel_estornar(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.painel_saldo(uuid), public.painel_gastar(uuid, integer), public.painel_estornar(uuid, jsonb) to service_role;

-- ---------- briefing ----------
create table if not exists public.briefings (
  user_id uuid primary key references auth.users (id) on delete cascade,
  campos jsonb not null default '{}'::jsonb check (jsonb_typeof(campos) = 'object' and length(campos::text) < 60000),
  enviado_em timestamptz,
  busca jsonb,                              -- nicho e termos que o servidor tirou do briefing (para o Farol)
  atualizado_em timestamptz not null default now()
);
-- ---------- conteúdos ----------
create table if not exists public.conteudos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  lote uuid, formato text not null, mes text not null, data date,
  titulo text, gancho text, roteiro text, legenda text, cta text, hashtags text[], orientacoes text,
  status text not null default 'novo' check (status in ('novo','aprovado','postado')),
  versao integer not null default 1,
  criado_em timestamptz not null default now()
);
create index if not exists conteudos_user_idx on public.conteudos (user_id, mes, data);
-- ---------- Farol e Radar ----------
create table if not exists public.estudos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  tipo text not null check (tipo in ('farol','radar')),
  periodo text not null,                    -- farol: 2026-12 · radar: 2026-S51
  status text not null default 'na_fila' check (status in ('na_fila','pesquisando','montando','pronto','erro')),
  tentativas integer not null default 0,
  pesquisa jsonb, resultado jsonb, erro text,
  criado_em timestamptz not null default now(), atualizado_em timestamptz not null default now(),
  unique (user_id, tipo, periodo)
);
create table if not exists public.radar_base (
  dia date primary key, dados jsonb not null, recebido_em timestamptz not null default now()
);
-- ---------- suporte e histórico ----------
create table if not exists public.chamados (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  nome text, telefone text, mensagem text not null, pagina text,
  status text not null default 'analisando' check (status in ('analisando','resolvido','com_marcelo','encerrado')),
  resposta text, resumo text, acoes jsonb not null default '[]'::jsonb,
  avisado_em timestamptz, criado_em timestamptz not null default now()
);
create index if not exists chamados_user_idx on public.chamados (user_id, criado_em desc);
create table if not exists public.atividades (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  acao text not null, ok boolean not null default true, detalhe jsonb not null default '{}'::jsonb,
  em timestamptz not null default now()
);
create index if not exists atividades_user_idx on public.atividades (user_id, em desc);

do $$ declare t text; begin
  foreach t in array array['briefings','conteudos','estudos','radar_base','chamados','atividades'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
  foreach t in array array['briefings','conteudos','estudos','chamados'] loop
    execute format('drop policy if exists "ler o próprio" on public.%I', t);
    execute format('create policy "ler o próprio" on public.%I for select to authenticated using (user_id = auth.uid())', t);
  end loop;
end $$;
grant all on public.acessos to service_role;
grant select (user_id, campos, enviado_em, atualizado_em) on public.briefings to authenticated;
grant select on public.conteudos to authenticated;
grant update (status, data) on public.conteudos to authenticated;
drop policy if exists "marcar o próprio" on public.conteudos;
create policy "marcar o próprio" on public.conteudos for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select (id, user_id, tipo, periodo, status, resultado, criado_em, atualizado_em) on public.estudos to authenticated;
grant select (id, user_id, mensagem, status, resposta, criado_em) on public.chamados to authenticated;
