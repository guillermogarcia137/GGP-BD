-- GGP BD: esquema base. Ejecutar una vez en un proyecto vacío.
-- Los usuarios aprobados se gestionan exclusivamente desde el servidor/administrador.
begin;
create table public.miembros (
 usuario_id uuid primary key references auth.users(id) on delete cascade,
 activo boolean not null default true,
 creado_en timestamptz not null default now()
);
create table public.obras (
 id uuid primary key default gen_random_uuid(),
 titulo text not null check (length(btrim(titulo)) between 1 and 250),
 tipo text not null check(tipo in ('libro','comic','manga','anime','serie','pelicula','videojuego','musica','carta')),
 anio integer check(anio between 1 and 9999),
 portada_url text,
 creado_en timestamptz not null default now()
);
create table public.creadores (
 id uuid primary key default gen_random_uuid(),
 nombre text not null check(length(btrim(nombre)) between 1 and 200)
);
create table public.obra_creador (
 obra_id uuid references public.obras(id) on delete cascade,
 creador_id uuid references public.creadores(id) on delete cascade,
 rol text not null,
 primary key(obra_id,creador_id,rol)
);
create table public.referencias_externas (
 proveedor text not null,
 id_externo text not null,
 obra_id uuid not null references public.obras(id) on delete cascade,
 primary key(proveedor,id_externo)
);
create table public.biblioteca (
 id uuid primary key default gen_random_uuid(),
 usuario_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 obra_id uuid references public.obras(id) on delete restrict,
 titulo_manual text check(length(btrim(titulo_manual)) between 1 and 250),
 tipo_manual text check(tipo_manual in ('libro','comic','manga','anime','serie','pelicula','videojuego','musica','carta')),
 formato text check(formato in ('fisico','digital','ambos','streaming')),
 estado text not null default 'pendiente' check(estado in ('pendiente','en_curso','completado','pausado','abandonado')),
 favorito boolean not null default false,
 valoracion numeric(3,1) check(valoracion between 0 and 10),
 progreso text,
 notas text,
 creado_en timestamptz not null default now(),
 check(obra_id is not null or (titulo_manual is not null and tipo_manual is not null)),
 unique(usuario_id,id),
 unique(usuario_id,obra_id)
);
create table public.sesiones (
 id uuid primary key default gen_random_uuid(),
 usuario_id uuid not null default auth.uid(),
 biblioteca_id uuid not null,
 fecha timestamptz not null default now(),
 minutos integer not null check(minutos between 1 and 1440),
 detalle text,
 foreign key(usuario_id,biblioteca_id) references public.biblioteca(usuario_id,id) on delete cascade
);
create index sesiones_usuario_fecha_idx on public.sesiones(usuario_id,fecha desc);
create index sesiones_biblioteca_idx on public.sesiones(usuario_id,biblioteca_id);
create index obra_creador_creador_idx on public.obra_creador(creador_id);
create index referencias_obra_idx on public.referencias_externas(obra_id);
create index biblioteca_obra_idx on public.biblioteca(obra_id);
-- No conceder acceso anónimo ni permitir cambios del catálogo desde el cliente.
do $$
declare t text;
begin
 foreach t in array array['miembros','obras','creadores','obra_creador','referencias_externas','biblioteca','sesiones'] loop
  execute format('alter table public.%I enable row level security',t);
  execute format('revoke all on table public.%I from public, anon, authenticated',t);
 end loop;
end $$;
grant select on public.miembros to authenticated;
create policy miembros_propio on public.miembros for select to authenticated
 using (usuario_id = (select auth.uid()));
-- Las obras compartidas solo se leen tras aprobación. No se publican títulos manuales.
do $$
declare t text;
begin
 foreach t in array array['obras','creadores','obra_creador','referencias_externas'] loop
  execute format('grant select on public.%I to authenticated',t);
  execute format('create policy catalogo_aprobado on public.%I for select to authenticated using (exists (select 1 from public.miembros m where m.usuario_id = (select auth.uid()) and m.activo))',t);
 end loop;
 foreach t in array array['biblioteca','sesiones'] loop
  execute format('grant select,insert,update,delete on public.%I to authenticated',t);
  execute format('create policy propietario_aprobado on public.%I for all to authenticated using (usuario_id = (select auth.uid()) and exists (select 1 from public.miembros m where m.usuario_id = (select auth.uid()) and m.activo)) with check (usuario_id = (select auth.uid()) and exists (select 1 from public.miembros m where m.usuario_id = (select auth.uid()) and m.activo))',t);
 end loop;
end $$;
commit;
