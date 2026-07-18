-- =============================================================
-- Esquema do banco de dados: Controle de Compras da Obra
-- Kitnet - Coophavila II, Campo Grande-MS
--
-- Como aplicar: abra o projeto no https://supabase.com,
-- vá em "SQL Editor" -> "New query", cole todo este arquivo
-- e clique em "Run".
-- =============================================================

-- Extensão para gerar UUIDs
create extension if not exists "pgcrypto";

-- -------------------------------------------------------------
-- Tabela: orcamento_geral
-- Guarda o orçamento total da obra e o nome/apelido da obra.
-- Uma linha por usuário.
-- -------------------------------------------------------------
create table if not exists orcamento_geral (
  user_id uuid primary key references auth.users (id) on delete cascade,
  nome_obra text not null default 'Kitnet - Coophavila II',
  endereco text default 'Coophavila II, Campo Grande - MS',
  valor_total numeric(12, 2) not null default 0,
  updated_at timestamptz not null default now()
);

-- -------------------------------------------------------------
-- Tabela: etapas
-- Etapas da obra (fundação, estrutura, acabamento, etc.)
-- -------------------------------------------------------------
create table if not exists etapas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  nome text not null,
  ordem int not null default 0,
  orcamento_previsto numeric(12, 2) not null default 0,
  cor text default '#3d6d4e',
  concluida boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists etapas_user_id_idx on etapas (user_id);

-- -------------------------------------------------------------
-- Tabela: compras
-- Cada compra de material/serviço vinculada a uma etapa.
-- -------------------------------------------------------------
create table if not exists compras (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  etapa_id uuid references etapas (id) on delete set null,
  descricao text not null,
  fornecedor text,
  categoria text,
  quantidade numeric,
  unidade text,
  valor numeric(12, 2) not null,
  forma_pagamento text,
  data_compra date not null default current_date,
  observacoes text,
  nota_fiscal_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists compras_user_id_idx on compras (user_id);
create index if not exists compras_etapa_id_idx on compras (etapa_id);
create index if not exists compras_data_idx on compras (data_compra);

-- -------------------------------------------------------------
-- Tabela: fotos_obra
-- Fotos de acompanhamento do andamento da obra.
-- -------------------------------------------------------------
create table if not exists fotos_obra (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  etapa_id uuid references etapas (id) on delete set null,
  descricao text,
  data_foto date not null default current_date,
  foto_path text not null,
  created_at timestamptz not null default now()
);

create index if not exists fotos_obra_user_id_idx on fotos_obra (user_id);
create index if not exists fotos_obra_etapa_id_idx on fotos_obra (etapa_id);

-- =============================================================
-- Row Level Security: cada usuário só enxerga e altera seus
-- próprios dados.
-- =============================================================
alter table orcamento_geral enable row level security;
alter table etapas enable row level security;
alter table compras enable row level security;
alter table fotos_obra enable row level security;

create policy "orcamento_geral_select_own" on orcamento_geral
  for select using (auth.uid() = user_id);
create policy "orcamento_geral_insert_own" on orcamento_geral
  for insert with check (auth.uid() = user_id);
create policy "orcamento_geral_update_own" on orcamento_geral
  for update using (auth.uid() = user_id);
create policy "orcamento_geral_delete_own" on orcamento_geral
  for delete using (auth.uid() = user_id);

create policy "etapas_select_own" on etapas
  for select using (auth.uid() = user_id);
create policy "etapas_insert_own" on etapas
  for insert with check (auth.uid() = user_id);
create policy "etapas_update_own" on etapas
  for update using (auth.uid() = user_id);
create policy "etapas_delete_own" on etapas
  for delete using (auth.uid() = user_id);

create policy "compras_select_own" on compras
  for select using (auth.uid() = user_id);
create policy "compras_insert_own" on compras
  for insert with check (auth.uid() = user_id);
create policy "compras_update_own" on compras
  for update using (auth.uid() = user_id);
create policy "compras_delete_own" on compras
  for delete using (auth.uid() = user_id);

create policy "fotos_obra_select_own" on fotos_obra
  for select using (auth.uid() = user_id);
create policy "fotos_obra_insert_own" on fotos_obra
  for insert with check (auth.uid() = user_id);
create policy "fotos_obra_update_own" on fotos_obra
  for update using (auth.uid() = user_id);
create policy "fotos_obra_delete_own" on fotos_obra
  for delete using (auth.uid() = user_id);

-- =============================================================
-- Storage: buckets privados para fotos de notas fiscais e
-- fotos do andamento da obra. Os arquivos são salvos em pastas
-- por usuário: <user_id>/<arquivo>
-- =============================================================
insert into storage.buckets (id, name, public)
values ('notas-fiscais', 'notas-fiscais', false)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('fotos-obra', 'fotos-obra', false)
on conflict (id) do nothing;

create policy "notas_fiscais_select_own"
  on storage.objects for select
  using (bucket_id = 'notas-fiscais' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "notas_fiscais_insert_own"
  on storage.objects for insert
  with check (bucket_id = 'notas-fiscais' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "notas_fiscais_update_own"
  on storage.objects for update
  using (bucket_id = 'notas-fiscais' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "notas_fiscais_delete_own"
  on storage.objects for delete
  using (bucket_id = 'notas-fiscais' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "fotos_obra_bucket_select_own"
  on storage.objects for select
  using (bucket_id = 'fotos-obra' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "fotos_obra_bucket_insert_own"
  on storage.objects for insert
  with check (bucket_id = 'fotos-obra' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "fotos_obra_bucket_update_own"
  on storage.objects for update
  using (bucket_id = 'fotos-obra' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "fotos_obra_bucket_delete_own"
  on storage.objects for delete
  using (bucket_id = 'fotos-obra' and (storage.foldername(name))[1] = auth.uid()::text);

-- =============================================================
-- Seed automático: quando um novo usuário se cadastra, cria
-- a linha de orçamento geral e as etapas padrão de uma
-- construção residencial (fundação até acabamento).
-- =============================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.orcamento_geral (user_id, nome_obra, endereco)
  values (new.id, 'Kitnet - Coophavila II', 'Coophavila II, Campo Grande - MS');

  insert into public.etapas (user_id, nome, ordem, cor) values
    (new.id, 'Serviços preliminares e terraplenagem', 1, '#8c7355'),
    (new.id, 'Fundação', 2, '#6b5b95'),
    (new.id, 'Estrutura (pilares, vigas e laje)', 3, '#3d6d4e'),
    (new.id, 'Alvenaria', 4, '#b5883c'),
    (new.id, 'Cobertura / Telhado', 5, '#8b4513'),
    (new.id, 'Instalações elétricas', 6, '#d4a34f'),
    (new.id, 'Instalações hidráulicas e sanitárias', 7, '#4a90a4'),
    (new.id, 'Reboco e contrapiso', 8, '#a0a0a0'),
    (new.id, 'Revestimentos (piso e azulejo)', 9, '#c1666b'),
    (new.id, 'Esquadrias (portas e janelas)', 10, '#5c8a6c'),
    (new.id, 'Pintura', 11, '#7a9cc6'),
    (new.id, 'Acabamento final (louças e metais)', 12, '#1e3a2f');

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
