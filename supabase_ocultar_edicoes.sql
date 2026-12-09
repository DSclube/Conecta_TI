-- Ocultar edições do público: só administradores logados enxergam edições ocultas.
-- Seguro para rodar mais de uma vez.
alter table public.edicoes add column if not exists oculta boolean not null default false;

-- A leitura passa a ser separada por papel: visitantes (anon) só veem edições visíveis;
-- usuários logados veem as visíveis e, se forem administradores, também as ocultas.
drop policy if exists "leitura publica" on public.edicoes;
create policy "leitura publica" on public.edicoes for select to anon using (not oculta);
drop policy if exists "leitura de logados" on public.edicoes;
create policy "leitura de logados" on public.edicoes for select to authenticated using (not oculta or (select public.is_admin()));
