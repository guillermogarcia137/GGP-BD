create table public.conexiones_steam (
  usuario_id uuid primary key references auth.users(id) on delete cascade,
  steam_id text check (steam_id ~ '^[0-9]{17}$'),
  estado_oauth uuid,
  expira_en timestamptz,
  check ((estado_oauth is null) = (expira_en is null))
);
alter table public.conexiones_steam enable row level security;
revoke all on public.conexiones_steam from public, anon, authenticated;
grant select, insert, update, delete on public.conexiones_steam to service_role;
