-- Setup inicial do Connecta TI (banco, acesso administrativo e métricas).
-- 1. No Supabase Auth, crie a conta administradora e desative novos cadastros públicos.
-- 2. Execute este arquivo no SQL Editor para criar tabelas, RLS e vincular o administrador.
-- A senha é gerenciada e armazenada com hash pelo Supabase Auth; nunca a inclua neste SQL.

create extension if not exists pgcrypto;

create table if not exists public.edicoes (
  id uuid primary key default gen_random_uuid(),
  numero integer not null check (numero > 0),
  ano integer not null default 1 check (ano > 0),
  publicada_em date not null default current_date,
  -- Estrutura JSON: principal, secundarias[], eventos[], tecnologia[], datas[], extras[]
  conteudo jsonb not null default '{}',
  created_at timestamptz not null default now(),
  unique (ano, numero)
);
create index if not exists edicoes_publicada_em_idx on public.edicoes (publicada_em desc);

-- slot=true como chave primária permite no máximo um administrador.
create table if not exists public.admins (
  slot boolean primary key default true check (slot),
  user_id uuid not null unique references auth.users(id) on delete cascade
);

create or replace function public.is_admin() returns boolean
language sql security definer stable set search_path = ''
as $$ select exists (
  select 1 from public.admins where slot = true and user_id = (select auth.uid())
) $$;

alter table public.edicoes enable row level security;
alter table public.admins enable row level security;

-- Edições ocultas: só administradores logados enxergam (veja também supabase_ocultar_edicoes.sql)
alter table public.edicoes add column if not exists oculta boolean not null default false;
drop policy if exists "leitura publica" on public.edicoes;
create policy "leitura publica" on public.edicoes for select to anon using (not oculta);
drop policy if exists "leitura de logados" on public.edicoes;
create policy "leitura de logados" on public.edicoes for select to authenticated using (not oculta or (select public.is_admin()));
drop policy if exists "admin insere" on public.edicoes;
create policy "admin insere" on public.edicoes for insert to authenticated with check ((select public.is_admin()));
drop policy if exists "admin altera" on public.edicoes;
create policy "admin altera" on public.edicoes for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "admin apaga" on public.edicoes;
create policy "admin apaga" on public.edicoes for delete to authenticated using ((select public.is_admin()));

grant select on public.edicoes to anon, authenticated;
grant insert, update, delete on public.edicoes to authenticated;
revoke all on public.admins from anon, authenticated;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- Métricas agregadas por edição e notícia.
create table if not exists public.noticia_metricas (
  id text primary key,
  curtidas integer not null default 0 check (curtidas >= 0),
  visualizacoes integer not null default 0 check (visualizacoes >= 0)
);
alter table public.noticia_metricas enable row level security;
drop policy if exists "leitura publica de metricas" on public.noticia_metricas;
create policy "leitura publica de metricas" on public.noticia_metricas for select using (true);
grant select on public.noticia_metricas to anon, authenticated;

create or replace function public.curtir_noticia(p_id text) returns void
language plpgsql security definer set search_path = ''
as $$ begin
  if p_id is null or length(p_id) > 300 then raise exception 'Identificador de notícia inválido'; end if;
  insert into public.noticia_metricas (id, curtidas) values (p_id, 1)
  on conflict (id) do update set curtidas = public.noticia_metricas.curtidas + 1;
end $$;

create or replace function public.descurtir_noticia(p_id text) returns void
language plpgsql security definer set search_path = ''
as $$ begin
  if p_id is null or length(p_id) > 300 then raise exception 'Identificador de notícia inválido'; end if;
  update public.noticia_metricas set curtidas = greatest(curtidas - 1, 0) where id = p_id;
end $$;

create or replace function public.visualizar_noticia(p_id text) returns void
language plpgsql security definer set search_path = ''
as $$ begin
  if p_id is null or length(p_id) > 300 then raise exception 'Identificador de notícia inválido'; end if;
  insert into public.noticia_metricas (id, visualizacoes) values (p_id, 1)
  on conflict (id) do update set visualizacoes = public.noticia_metricas.visualizacoes + 1;
end $$;

revoke all on function public.curtir_noticia(text) from public;
revoke all on function public.descurtir_noticia(text) from public;
revoke all on function public.visualizar_noticia(text) from public;
grant execute on function public.curtir_noticia(text), public.descurtir_noticia(text), public.visualizar_noticia(text) to anon, authenticated;

-- Mensagens anónimas do especial de fim de ano.
-- Não existe campo para nome do aluno: somente o professor homenageado e a mensagem são armazenados.
create table if not exists public.mensagens_fim_ano (
  id uuid primary key default gen_random_uuid(),
  professor text not null check (char_length(btrim(professor)) between 2 and 120),
  mensagem text not null check (char_length(btrim(mensagem)) between 10 and 1000),
  aprovada boolean not null default false,
  criada_em timestamptz not null default now()
);
create index if not exists mensagens_fim_ano_status_idx on public.mensagens_fim_ano (aprovada, criada_em desc);
alter table public.mensagens_fim_ano enable row level security;
drop policy if exists "leitura pública de mensagens aprovadas" on public.mensagens_fim_ano;
create policy "leitura pública de mensagens aprovadas" on public.mensagens_fim_ano
  for select using (aprovada = true or (select public.is_admin()));
drop policy if exists "envio público de mensagens" on public.mensagens_fim_ano;
create policy "envio público de mensagens" on public.mensagens_fim_ano
  for insert to anon, authenticated
  with check (aprovada = false and char_length(btrim(professor)) between 2 and 120 and char_length(btrim(mensagem)) between 10 and 1000);
drop policy if exists "admin modera mensagens" on public.mensagens_fim_ano;
create policy "admin modera mensagens" on public.mensagens_fim_ano
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "admin exclui mensagens" on public.mensagens_fim_ano;
create policy "admin exclui mensagens" on public.mensagens_fim_ano
  for delete to authenticated using ((select public.is_admin()));
grant select on public.mensagens_fim_ano to anon, authenticated;
grant insert on public.mensagens_fim_ano to anon, authenticated;
grant update, delete on public.mensagens_fim_ano to authenticated;

-- Imagens das matérias: leitura pública para exibição no jornal e gestão só pelo administrador.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'connecta-ti-images',
  'connecta-ti-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "imagens do jornal visiveis publicamente" on storage.objects;
create policy "imagens do jornal visiveis publicamente"
  on storage.objects for select
  using (bucket_id = 'connecta-ti-images');

drop policy if exists "admin envia imagens do jornal" on storage.objects;
create policy "admin envia imagens do jornal"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'connecta-ti-images' and (select public.is_admin()));

drop policy if exists "admin atualiza imagens do jornal" on storage.objects;
create policy "admin atualiza imagens do jornal"
  on storage.objects for update to authenticated
  using (bucket_id = 'connecta-ti-images' and (select public.is_admin()))
  with check (bucket_id = 'connecta-ti-images' and (select public.is_admin()));

drop policy if exists "admin remove imagens do jornal" on storage.objects;
create policy "admin remove imagens do jornal"
  on storage.objects for delete to authenticated
  using (bucket_id = 'connecta-ti-images' and (select public.is_admin()));

-- Vincula o único usuário criado em Supabase Auth ao perfil administrador.
-- Se executar o arquivo antes de criar o usuário, execute este comando depois:
insert into public.admins (user_id)
select id from auth.users where lower(email) = lower('ds.clube00@gmail.com')
on conflict do nothing;
