-- Usuarios con soft delete: eliminado_en nulo = visible.
create table public.usuarios (
  id uuid primary key default gen_random_uuid(),
  correo text not null check (correo ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  nombre text not null check (btrim(nombre) <> ''),
  pais text not null check (btrim(pais) <> ''),
  estatus boolean not null default true,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  eliminado_en timestamptz
);

-- Correo unico solo entre visibles: el correo de un usuario oculto se puede reutilizar.
create unique index usuarios_correo_visible_uq on public.usuarios (lower(correo)) where eliminado_en is null;

create function public.usuarios_touch() returns trigger language plpgsql as $$
begin new.actualizado_en = now(); return new; end $$;
create trigger usuarios_touch before update on public.usuarios
  for each row execute function public.usuarios_touch();

alter table public.usuarios enable row level security;

-- La API usa la clave secreta (rol service_role). Solo lo que necesita: sin delete.
revoke all on public.usuarios from anon, authenticated, service_role;
grant select, insert, update on public.usuarios to service_role;
create policy usuarios_service_all on public.usuarios for all to service_role using (true) with check (true);
