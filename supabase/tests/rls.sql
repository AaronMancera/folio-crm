\set ON_ERROR_STOP on
insert into auth.users values ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000b');
set role authenticated;
set test.uid = '00000000-0000-0000-0000-00000000000a';
insert into clients (id, name) values ('10000000-0000-0000-0000-000000000001', 'María García Peña');
insert into storage.objects values ('documents', '00000000-0000-0000-0000-00000000000a/x/a.pdf');
do $$ begin
  assert (select count(*) from clients where search_text like '%garcia pena%') = 1, 'búsqueda sin tildes';
end $$;

insert into documents (id, client_id, name, storage_path, size_bytes) values ('20000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','a.pdf','00000000-0000-0000-0000-00000000000a/x/a.pdf',1);
insert into deadlines (client_id, document_id, title, due_on) values ('10000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','Vence','2027-02-28');

insert into portal_links (client_id, token_hash, expires_at) values ('10000000-0000-0000-0000-000000000001', 'h', now() + interval '1 day');

set test.uid = '00000000-0000-0000-0000-00000000000b';
do $$ begin
  assert (select count(*) from portal_links) = 0, 'B ve enlaces de A';
  begin
    insert into portal_links (client_id, token_hash, expires_at) values ('10000000-0000-0000-0000-000000000001', 'x', now());
    raise exception 'B ha creado un enlace para un cliente de A';
  exception when foreign_key_violation or unique_violation then null; end;
end $$;
do $$ begin
  assert (select count(*) from clients) = 0, 'B ve clientes de A';
  assert (select count(*) from storage.objects) = 0, 'B ve archivos de A';
  assert (select count(*) from deadlines) = 0, 'B ve plazos de A';
  begin
    insert into matters (client_id, reference, title) values ('10000000-0000-0000-0000-000000000001','X','X');
    raise exception 'B ha colgado un expediente de un cliente de A';
  exception when foreign_key_violation then null; end;
  begin
    insert into storage.objects values ('documents', '00000000-0000-0000-0000-00000000000a/x/b.pdf');
    raise exception 'B ha subido a la carpeta de A';
  exception when insufficient_privilege then null; end;
end $$;
set test.uid = '00000000-0000-0000-0000-00000000000a';
delete from documents;
do $$ begin
  assert (select count(*) from deadlines where document_id is null) = 1, 'el plazo debe conservarse';
end $$;
\echo 'RLS OK'
