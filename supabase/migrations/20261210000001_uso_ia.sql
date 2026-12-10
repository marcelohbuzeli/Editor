-- Quantos tokens cada vídeo usou no "Editar com IA" (uma linha por edição).
-- Só o servidor grava (chave service_role na função editar-ia); cada usuário lê só as suas linhas.
create table if not exists public.uso_ia (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  criado_em timestamptz not null default now(),
  modelo text,
  ok boolean not null default true,          -- false = a IA respondeu, mas a receita não serviu (nenhum crédito gasto)
  entrada integer not null default 0,        -- tokens de entrada sem cache
  cache_leitura integer not null default 0,  -- tokens lidos do cache (prompt de sistema)
  cache_escrita integer not null default 0,  -- tokens gravados no cache
  saida integer not null default 0,          -- tokens de saída (inclui o raciocínio)
  total integer generated always as (entrada + cache_leitura + cache_escrita + saida) stored,
  custo_usd numeric(10, 5),                  -- estimativa pelo preço de tabela do modelo
  creditos integer not null default 0,
  duracao_bruta_s numeric(8, 1),
  palavras integer,
  quadros integer,
  referencias integer
);
create index if not exists uso_ia_user_idx on public.uso_ia (user_id, criado_em desc);
alter table public.uso_ia enable row level security;
revoke all on public.uso_ia from anon, authenticated;
grant select on public.uso_ia to authenticated;
drop policy if exists "uso_ia: ler o próprio" on public.uso_ia;
create policy "uso_ia: ler o próprio" on public.uso_ia for select to authenticated using (user_id = auth.uid());

-- resumo para o dono do produto (rode no SQL Editor):
--   select count(*) edicoes, round(avg(total)) tokens_media, max(total) tokens_max,
--          round(avg(custo_usd), 4) usd_media, round(avg(total / nullif(duracao_bruta_s, 0))) tokens_por_s
--   from public.uso_ia where ok;
