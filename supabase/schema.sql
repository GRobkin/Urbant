-- Urbant: tablas de la Sprint 2. Pegar en Supabase > SQL Editor y ejecutar una vez.
-- Los perfiles, usuarios y la tabla de imágenes se agregan con la autenticación.

create type tipo_inmueble as enum ('casa', 'apartamento', 'terreno');
create type tipo_operacion as enum ('venta', 'alquiler');
create type estado_solicitud as enum ('pendiente', 'aprobada', 'rechazada');
create type estado_casa as enum ('disponible', 'reservado', 'vendido');

create table solicitudes (
	id bigint generated always as identity primary key,
	cliente_nombre text not null,
	cliente_email text not null,
	tipo tipo_inmueble not null,
	direccion text not null,
	ciudad text not null,
	departamento text not null,
	precio numeric(12, 2) not null check (precio > 0),
	operacion tipo_operacion not null,
	dormitorios smallint not null check (dormitorios >= 0),
	banos smallint not null check (banos >= 0),
	area_m2 numeric(8, 2) not null check (area_m2 > 0),
	garaje_autos smallint not null default 0 check (garaje_autos >= 0),
	caracteristicas text[] not null default '{}',
	descripcion text not null,
	estado estado_solicitud not null default 'pendiente',
	motivo_rechazo text,
	creada_en timestamptz not null default now(),
	check (estado <> 'rechazada' or length(trim(coalesce(motivo_rechazo, ''))) >= 5)
);

create table casas (
	id bigint generated always as identity primary key,
	solicitud_id bigint unique references solicitudes (id) on delete set null,
	foto text not null,
	tipo tipo_inmueble not null,
	direccion text not null,
	ciudad text not null,
	departamento text not null,
	precio numeric(12, 2) not null check (precio > 0),
	operacion tipo_operacion not null,
	dormitorios smallint not null check (dormitorios >= 0),
	banos smallint not null check (banos >= 0),
	area_m2 numeric(8, 2) not null check (area_m2 > 0),
	garaje_autos smallint not null default 0 check (garaje_autos >= 0),
	caracteristicas text[] not null default '{}',
	descripcion text not null,
	estado estado_casa not null default 'disponible',
	publicada_en timestamptz not null default now()
);

-- Seguridad: los inmuebles disponibles son de lectura pública. Todo lo demás pasa por el servidor,
-- que usa la clave secreta.
alter table solicitudes enable row level security;
alter table casas enable row level security;

create policy "catalogo publico" on casas for select using (estado = 'disponible');

-- Aprobar en una sola transacción: marca la solicitud y publica el inmueble.
create function aprobar_solicitud(p_id bigint, p_foto text) returns boolean
language plpgsql
set search_path = public
as $$
declare
	s solicitudes;
begin
	update solicitudes set estado = 'aprobada'
	where id = p_id and estado = 'pendiente'
	returning * into s;

	if not found then
		return false;
	end if;

	insert into casas (solicitud_id, foto, tipo, direccion, ciudad, departamento, precio, operacion,
		dormitorios, banos, area_m2, garaje_autos, caracteristicas, descripcion)
	values (s.id, p_foto, s.tipo, s.direccion, s.ciudad, s.departamento, s.precio, s.operacion,
		s.dormitorios, s.banos, s.area_m2, s.garaje_autos, s.caracteristicas, s.descripcion);

	return true;
end;
$$;

revoke execute on function aprobar_solicitud(bigint, text) from public, anon, authenticated;
grant execute on function aprobar_solicitud(bigint, text) to service_role;
