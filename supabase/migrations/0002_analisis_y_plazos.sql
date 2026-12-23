begin;

alter table public.documents add column analysis jsonb;
alter table public.documents add unique (id, owner_id);

create table public.deadlines (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  client_id uuid not null,
  matter_id uuid,
  document_id uuid,
  title text not null check (length(trim(title)) > 0),
  due_on date not null,
  done boolean not null default false,
  created_at timestamptz not null default now(),
  unique (document_id, title, due_on),
  foreign key (client_id, owner_id) references public.clients(id, owner_id),
  foreign key (matter_id, client_id, owner_id) references public.matters(id, client_id, owner_id),
  -- al borrar el documento, el plazo confirmado se conserva
  foreign key (document_id, owner_id) references public.documents(id, owner_id) on delete set null (document_id)
);
create index on public.deadlines (owner_id, done, due_on);

alter table public.deadlines enable row level security;
create policy own_deadlines on public.deadlines for all to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
grant select, insert, update, delete on public.deadlines to authenticated, service_role;

commit;
