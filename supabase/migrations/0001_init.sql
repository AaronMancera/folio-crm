create extension if not exists unaccent with schema extensions;

-- unaccent no es "immutable"; este envoltorio permite usarlo en columnas generadas.
create function public.normalize_text(value text) returns text
language sql immutable parallel safe set search_path = ''
as $$ select lower(extensions.unaccent('extensions.unaccent'::regdictionary, value)) $$;

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  tax_id text, email text, phone text, address text, notes text,
  created_at timestamptz not null default now(),
  search_text text generated always as (public.normalize_text(
    name || ' ' || coalesce(tax_id,'') || ' ' || coalesce(email,'') || ' ' || coalesce(phone,''))) stored,
  unique (id, owner_id)
);

create table public.matters (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  client_id uuid not null,
  reference text not null check (length(trim(reference)) > 0),
  title text not null check (length(trim(title)) > 0),
  area text not null default 'civil' check (area in ('civil','penal','laboral','mercantil','familia','administrativo','otro')),
  status text not null default 'abierto' check (status in ('abierto','en_espera','cerrado')),
  court text, case_number text, description text,
  opened_on date not null default current_date,
  created_at timestamptz not null default now(),
  search_text text generated always as (public.normalize_text(
    reference || ' ' || title || ' ' || coalesce(court,'') || ' ' || coalesce(case_number,''))) stored,
  unique (owner_id, reference),
  unique (id, client_id, owner_id),
  -- un expediente solo puede colgar de un cliente del mismo usuario
  foreign key (client_id, owner_id) references public.clients(id, owner_id)
);

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  client_id uuid not null,
  matter_id uuid,
  name text not null check (length(trim(name)) > 0),
  storage_path text not null unique,
  size_bytes bigint not null check (size_bytes >= 0),
  created_at timestamptz not null default now(),
  search_text text generated always as (public.normalize_text(name)) stored,
  foreign key (client_id, owner_id) references public.clients(id, owner_id),
  foreign key (matter_id, client_id, owner_id) references public.matters(id, client_id, owner_id),
  check (split_part(storage_path, '/', 1) = owner_id::text)
);

create index on public.matters (client_id);
create index on public.documents (client_id);
create index on public.documents (matter_id);

alter table public.clients enable row level security;
alter table public.matters enable row level security;
alter table public.documents enable row level security;

create policy own_clients on public.clients for all to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy own_matters on public.matters for all to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy own_documents on public.documents for all to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

grant select, insert, update, delete on public.clients, public.matters, public.documents to authenticated, service_role;

-- Archivos: bucket privado; cada usuario solo accede a su carpeta.
insert into storage.buckets (id, name, public, file_size_limit)
values ('documents', 'documents', false, 20971520);

create policy own_files_read on storage.objects for select to authenticated
  using (bucket_id = 'documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy own_files_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy own_files_delete on storage.objects for delete to authenticated
  using (bucket_id = 'documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
