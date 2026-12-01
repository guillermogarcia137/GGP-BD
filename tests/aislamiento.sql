-- Ejecutar como administrador. Todas las filas sintéticas desaparecen al finalizar.
begin;
select set_config('ggptest.a', gen_random_uuid()::text,true),set_config('ggptest.b',gen_random_uuid()::text,true),set_config('ggptest.c',gen_random_uuid()::text,true);
insert into auth.users(id) select current_setting('ggptest.'||k)::uuid from unnest(array['a','b','c']) k;
insert into public.miembros(usuario_id) select current_setting('ggptest.'||k)::uuid from unnest(array['a','b']) k;
set local role authenticated;
select set_config('request.jwt.claim.sub',current_setting('ggptest.a'),true);
insert into public.biblioteca(titulo_manual,tipo_manual,numero_set_manual,porcentaje) values ('Montaje de prueba','lego','21309',20);
insert into public.sesiones(biblioteca_id,minutos) select id,15 from public.biblioteca;
update public.biblioteca set porcentaje=30 where version=1;
do $$ begin
 if (select count(*) from public.biblioteca where version=2 and porcentaje=30)<>1 or (select count(*) from public.sesiones)<>1 then raise exception 'Error al guardar'; end if;
end $$;
select set_config('request.jwt.claim.sub',current_setting('ggptest.b'),true);
do $$ begin
 if exists(select from public.biblioteca) or exists(select from public.sesiones) then raise exception 'Lectura cruzada';end if;
 update public.biblioteca set favorito=true; if found then raise exception 'Escritura cruzada';end if;
end $$;
select set_config('request.jwt.claim.sub',current_setting('ggptest.c'),true);
do $$ begin
 if exists(select from public.obras) then raise exception 'Catálogo sin aprobación'; end if;
 begin
 insert into public.biblioteca(titulo_manual,tipo_manual) values ('Ficha','libro');
 raise exception 'Alta sin aprobación';
 exception when insufficient_privilege then null;
 end;
end $$;
rollback;
