\set ON_ERROR_STOP on
insert into auth.users values ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000b');
set role authenticated;
set test.uid = '00000000-0000-0000-0000-00000000000a';
insert into clients (id, name) values ('10000000-0000-0000-0000-000000000001', 'María García Peña');
insert into storage.objects values ('documents', '00000000-0000-0000-0000-00000000000a/x/a.pdf');
do $$ begin
  assert (select count(*) from clients where search_text like '%garcia pena%') = 1, 'búsqueda sin tildes';
end $$;

set test.uid = '00000000-0000-0000-0000-00000000000b';
do $$ begin
  assert (select count(*) from clients) = 0, 'B ve clientes de A';
  assert (select count(*) from storage.objects) = 0, 'B ve archivos de A';
  begin
    insert into matters (client_id, reference, title) values ('10000000-0000-0000-0000-000000000001','X','X');
    raise exception 'B ha colgado un expediente de un cliente de A';
  exception when foreign_key_violation then null; end;
  begin
    insert into storage.objects values ('documents', '00000000-0000-0000-0000-00000000000a/x/b.pdf');
    raise exception 'B ha subido a la carpeta de A';
  exception when insufficient_privilege then null; end;
end $$;
\echo 'RLS OK'
