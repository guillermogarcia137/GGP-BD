-- Ampliación compatible con el catálogo y las entradas anteriores.
alter table public.biblioteca
  add column portada_manual text check (portada_manual ~ '^https://' and length(portada_manual) <= 2048),
  add column creador_manual text check (length(creador_manual) <= 200),
  add column plataforma text check (length(plataforma) <= 100),
  add column porcentaje integer check (porcentaje between 0 and 100),
  add column version integer not null default 1;

create function public.versionar_biblioteca() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  new.version := old.version + 1;
  return new;
end;
$$;
revoke all on function public.versionar_biblioteca() from public, anon, authenticated;
create trigger actualizar_version before update on public.biblioteca
for each row execute function public.versionar_biblioteca();
