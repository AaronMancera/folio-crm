begin;

alter table public.documents add column shared boolean not null default false;
alter table public.matters add column portal_note text;

create table public.portal_links (
  client_id uuid primary key,
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  token_hash text not null unique, -- nunca se guarda el enlace, solo su huella
  expires_at timestamptz not null,
  foreign key (client_id, owner_id) references public.clients(id, owner_id) on delete cascade
);
alter table public.portal_links enable row level security;
create policy own_portal_links on public.portal_links for all to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
grant select, insert, update, delete on public.portal_links to authenticated, service_role;

commit;
