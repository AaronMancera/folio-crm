-- Consulta mínima, sin acceso a datos, para la tarea diaria que evita que el proyecto se pause.
create or replace function public.ping() returns int language sql stable set search_path = '' as $$ select 1 $$;
grant execute on function public.ping() to anon;
