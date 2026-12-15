// Acceso a datos. Con el .env completo usa Supabase; sin él, datos de ejemplo en memoria
// que vuelven a su valor inicial al reiniciar el servidor.
// Al estar dentro de una carpeta /server/, SvelteKit impide importarlo desde el cliente.

import type {
	Casa,
	DatosPropiedad,
	EstadoCasa,
	EstadoSolicitud,
	FiltrosCatalogo,
	Solicitud
} from '#lib/types.ts';
import { supabase } from './supabase.ts';

const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}`;

const casas: Casa[] = [
	{
		id: 1,
		solicitudId: null,
		foto: unsplash('1502672260266-1c1ef2d93688'),
		tipo: 'apartamento',
		direccion: 'Av. Brasil 2450',
		ciudad: 'Montevideo',
		departamento: 'Montevideo',
		precio: 285000,
		operacion: 'venta',
		dormitorios: 3,
		banos: 2,
		areaM2: 120,
		garajeAutos: 1,
		caracteristicas: ['Balcón', 'Calefacción'],
		descripcion: 'Apartamento luminoso a dos cuadras de la rambla, con vista despejada.',
		estado: 'disponible',
		publicadaEn: '2026-09-02T10:00:00.000Z'
	},
	{
		id: 2,
		solicitudId: null,
		foto: unsplash('1613490493576-7fde63acd811'),
		tipo: 'casa',
		direccion: 'Calle 20 n.º 1180',
		ciudad: 'Punta del Este',
		departamento: 'Maldonado',
		precio: 1800,
		operacion: 'alquiler',
		dormitorios: 2,
		banos: 1,
		areaM2: 75,
		garajeAutos: 0,
		caracteristicas: ['Piscina', 'Amueblado'],
		descripcion: 'Casa de verano cerca de la playa Brava, ideal para familias.',
		estado: 'disponible',
		publicadaEn: '2026-09-15T14:30:00.000Z'
	},
	{
		id: 3,
		solicitudId: null,
		foto: unsplash('1522708323590-d24dbb6b0267'),
		tipo: 'apartamento',
		direccion: 'Rivera 3321',
		ciudad: 'Montevideo',
		departamento: 'Montevideo',
		precio: 950,
		operacion: 'alquiler',
		dormitorios: 1,
		banos: 1,
		areaM2: 45,
		garajeAutos: 0,
		caracteristicas: ['Portería', 'Ascensor'],
		descripcion: 'Monoambiente amplio, ideal para estudiantes o parejas.',
		estado: 'reservado',
		publicadaEn: '2026-10-01T09:15:00.000Z'
	},
	{
		id: 4,
		solicitudId: null,
		foto: unsplash('1570129477492-45c003edd2be'),
		tipo: 'casa',
		direccion: 'Gral. Flores 455',
		ciudad: 'Colonia del Sacramento',
		departamento: 'Colonia',
		precio: 198000,
		operacion: 'venta',
		dormitorios: 4,
		banos: 3,
		areaM2: 210,
		garajeAutos: 2,
		caracteristicas: ['Jardín', 'Parrillero'],
		descripcion: 'Casa colonial restaurada en el barrio histórico, con patio arbolado.',
		estado: 'disponible',
		publicadaEn: '2026-10-20T16:45:00.000Z'
	},
	{
		id: 5,
		solicitudId: null,
		foto: unsplash('1500382017468-9049fed747ef'),
		tipo: 'terreno',
		direccion: 'Camino de los Horneros km 3',
		ciudad: 'Colonia del Sacramento',
		departamento: 'Colonia',
		precio: 65000,
		operacion: 'venta',
		dormitorios: 0,
		banos: 0,
		areaM2: 1200,
		garajeAutos: 0,
		caracteristicas: ['Luz y agua en la puerta', 'Apto para construir'],
		descripcion: 'Terreno llano rodeado de campo, a diez minutos del centro histórico.',
		estado: 'disponible',
		publicadaEn: '2026-10-28T11:00:00.000Z'
	}
];

const solicitudes: Solicitud[] = [
	{
		id: 1,
		clienteNombre: 'Ana Pereira',
		clienteEmail: 'ana@ejemplo.com',
		tipo: 'apartamento',
		direccion: 'Bvar. Artigas 1500',
		ciudad: 'Montevideo',
		departamento: 'Montevideo',
		precio: 320000,
		operacion: 'venta',
		dormitorios: 3,
		banos: 2,
		areaM2: 140,
		garajeAutos: 1,
		caracteristicas: ['Terraza'],
		descripcion: 'Penthouse con terraza propia y parrillero.',
		estado: 'pendiente',
		motivoRechazo: null,
		creadaEn: '2026-11-05T12:00:00.000Z'
	},
	{
		id: 2,
		clienteNombre: 'Carlos Méndez',
		clienteEmail: 'carlos@ejemplo.com',
		tipo: 'casa',
		direccion: 'Uruguay 870',
		ciudad: 'Salto',
		departamento: 'Salto',
		precio: 600,
		operacion: 'alquiler',
		dormitorios: 2,
		banos: 1,
		areaM2: 60,
		garajeAutos: 0,
		caracteristicas: ['Patio'],
		descripcion: 'Casa sencilla cerca del centro.',
		estado: 'rechazada',
		motivoRechazo: 'Faltan fotos y el título de propiedad.',
		creadaEn: '2026-11-01T08:30:00.000Z'
	}
];

let siguienteIdSolicitud = solicitudes.length + 1;
let siguienteIdCasa = Math.max(...casas.map((c) => c.id)) + 1;

// La solicitud todavía no sube fotos: si el funcionario no indica una URL, se publica con esta.
const FOTO_PROVISORIA = unsplash('1502672260266-1c1ef2d93688');

// ---------- Conversión entre columnas (snake_case) y tipos (camelCase) ----------

type Fila = Record<string, unknown>;

const aCamel = (texto: string) => texto.replace(/_([a-z0-9])/g, (_, c: string) => c.toUpperCase());
const aSnake = (texto: string) =>
	texto === 'areaM2' ? 'area_m2' : texto.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);
const convertir = (objeto: object, clave: (k: string) => string) =>
	Object.fromEntries(Object.entries(objeto).map(([k, v]) => [clave(k), v]));

const desdeFila = <T>(fila: Fila) => convertir(fila, aCamel) as T;

/** Corta con un error si Supabase devolvió uno. */
function revisar<T>({ data, error }: { data: T; error: { message: string } | null }): T {
	if (error) throw new Error(`Supabase: ${error.message}`);
	return data;
}

// ---------- Casas (catálogo) ----------

export async function listarCasas(filtros: FiltrosCatalogo = {}): Promise<Casa[]> {
	if (supabase) {
		let consulta = supabase.from('casas').select('*').order('publicada_en');
		if (filtros.tipo) consulta = consulta.eq('tipo', filtros.tipo);
		if (filtros.operacion) consulta = consulta.eq('operacion', filtros.operacion);
		if (filtros.departamento) consulta = consulta.eq('departamento', filtros.departamento);
		if (filtros.precioMin !== undefined) consulta = consulta.gte('precio', filtros.precioMin);
		if (filtros.precioMax !== undefined) consulta = consulta.lte('precio', filtros.precioMax);
		if (filtros.dormitorios !== undefined)
			consulta = consulta.gte('dormitorios', filtros.dormitorios);
		if (filtros.conGaraje) consulta = consulta.gt('garaje_autos', 0);
		return (revisar(await consulta) ?? []).map((f) => desdeFila<Casa>(f));
	}

	return casas.filter(
		(c) =>
			(!filtros.tipo || c.tipo === filtros.tipo) &&
			(!filtros.operacion || c.operacion === filtros.operacion) &&
			(!filtros.departamento || c.departamento === filtros.departamento) &&
			(filtros.precioMin === undefined || c.precio >= filtros.precioMin) &&
			(filtros.precioMax === undefined || c.precio <= filtros.precioMax) &&
			(filtros.dormitorios === undefined || c.dormitorios >= filtros.dormitorios) &&
			(!filtros.conGaraje || c.garajeAutos > 0)
	);
}

/** Un inmueble publicado y disponible, o null. El filtro va acá porque el servidor no pasa por RLS. */
export async function obtenerCasa(id: number): Promise<Casa | null> {
	if (supabase) {
		const fila = revisar(
			await supabase.from('casas').select('*').eq('id', id).eq('estado', 'disponible').maybeSingle()
		);
		return fila ? desdeFila<Casa>(fila as Fila) : null;
	}

	return casas.find((c) => c.id === id && c.estado === 'disponible') ?? null;
}

/** Un inmueble en cualquier estado, para el área de funcionarios. */
export async function buscarCasa(id: number): Promise<Casa | null> {
	if (supabase) {
		const fila = revisar(await supabase.from('casas').select('*').eq('id', id).maybeSingle());
		return fila ? desdeFila<Casa>(fila as Fila) : null;
	}

	return casas.find((c) => c.id === id) ?? null;
}

export async function actualizarCasa(
	id: number,
	cambios: Partial<DatosPropiedad & { estado: EstadoCasa; foto: string }>
): Promise<boolean> {
	if (supabase) {
		const filas = revisar(
			await supabase.from('casas').update(convertir(cambios, aSnake)).eq('id', id).select('id')
		);
		return Boolean(filas?.length);
	}

	const casa = casas.find((c) => c.id === id);
	if (!casa) return false;
	Object.assign(casa, cambios);
	return true;
}

export async function eliminarCasa(id: number): Promise<boolean> {
	if (supabase) {
		const filas = revisar(await supabase.from('casas').delete().eq('id', id).select('id'));
		return Boolean(filas?.length);
	}

	const indice = casas.findIndex((c) => c.id === id);
	if (indice < 0) return false;
	casas.splice(indice, 1);
	return true;
}

// ---------- Solicitudes ----------

export async function listarSolicitudes(estado?: EstadoSolicitud): Promise<Solicitud[]> {
	if (supabase) {
		let consulta = supabase.from('solicitudes').select('*').order('creada_en');
		if (estado) consulta = consulta.eq('estado', estado);
		return (revisar(await consulta) ?? []).map((f) => desdeFila<Solicitud>(f));
	}

	return solicitudes.filter((s) => !estado || s.estado === estado);
}

export async function crearSolicitud(
	datos: DatosPropiedad & { clienteNombre: string; clienteEmail: string }
): Promise<Solicitud> {
	if (supabase) {
		const fila = revisar(
			await supabase.from('solicitudes').insert(convertir(datos, aSnake)).select().single()
		);
		return desdeFila<Solicitud>(fila as Fila);
	}

	const nueva: Solicitud = {
		...datos,
		id: siguienteIdSolicitud++,
		estado: 'pendiente',
		motivoRechazo: null,
		creadaEn: new Date().toISOString()
	};
	solicitudes.push(nueva);
	return nueva;
}

/** Publica el inmueble de una solicitud pendiente. false si ya no estaba pendiente. */
export async function aprobarSolicitud(id: number, foto = FOTO_PROVISORIA): Promise<boolean> {
	if (supabase) {
		return Boolean(revisar(await supabase.rpc('aprobar_solicitud', { p_id: id, p_foto: foto })));
	}

	const solicitud = solicitudes.find((s) => s.id === id && s.estado === 'pendiente');
	if (!solicitud) return false;
	solicitud.estado = 'aprobada';
	casas.push({
		tipo: solicitud.tipo,
		direccion: solicitud.direccion,
		ciudad: solicitud.ciudad,
		departamento: solicitud.departamento,
		precio: solicitud.precio,
		operacion: solicitud.operacion,
		dormitorios: solicitud.dormitorios,
		banos: solicitud.banos,
		areaM2: solicitud.areaM2,
		garajeAutos: solicitud.garajeAutos,
		caracteristicas: solicitud.caracteristicas,
		descripcion: solicitud.descripcion,
		id: siguienteIdCasa++,
		solicitudId: solicitud.id,
		foto,
		estado: 'disponible',
		publicadaEn: new Date().toISOString()
	});
	return true;
}

/** Borra una solicitud rechazada. Las pendientes y aprobadas no se pueden borrar. */
export async function eliminarSolicitud(id: number): Promise<boolean> {
	if (supabase) {
		const filas = revisar(
			await supabase
				.from('solicitudes')
				.delete()
				.eq('id', id)
				.eq('estado', 'rechazada')
				.select('id')
		);
		return Boolean(filas?.length);
	}

	const indice = solicitudes.findIndex((s) => s.id === id && s.estado === 'rechazada');
	if (indice < 0) return false;
	solicitudes.splice(indice, 1);
	return true;
}

export async function rechazarSolicitud(id: number, motivo: string): Promise<boolean> {
	if (supabase) {
		const filas = revisar(
			await supabase
				.from('solicitudes')
				.update({ estado: 'rechazada', motivo_rechazo: motivo })
				.eq('id', id)
				.eq('estado', 'pendiente')
				.select('id')
		);
		return Boolean(filas?.length);
	}

	const solicitud = solicitudes.find((s) => s.id === id && s.estado === 'pendiente');
	if (!solicitud) return false;
	solicitud.estado = 'rechazada';
	solicitud.motivoRechazo = motivo;
	return true;
}
