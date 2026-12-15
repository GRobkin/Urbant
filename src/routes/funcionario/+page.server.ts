import { error, fail } from '@sveltejs/kit';
import { dev } from '$app/env';
import type { Actions, PageServerLoad } from './$types';
import {
	actualizarCasa,
	aprobarSolicitud,
	eliminarCasa,
	listarCasas,
	listarSolicitudes,
	rechazarSolicitud
} from '#lib/server/datos.ts';
import type { EstadoCasa, EstadoSolicitud } from '#lib/types.ts';

const ESTADOS_SOLICITUD: EstadoSolicitud[] = ['pendiente', 'aprobada', 'rechazada'];
const ESTADOS_CASA: EstadoCasa[] = ['disponible', 'reservado', 'vendido'];

// Sin autenticación todavía: el área solo existe en desarrollo local.
// Se reemplaza por el control de rol cuando se conecte el inicio de sesión.
function soloEnDesarrollo() {
	if (!dev) error(404, 'Not found');
}

export const load: PageServerLoad = async ({ url }) => {
	soloEnDesarrollo();
	const estado = ESTADOS_SOLICITUD.find((e) => e === url.searchParams.get('estado'));
	const [solicitudes, casas] = await Promise.all([listarSolicitudes(estado), listarCasas()]);
	return { estado, solicitudes, casas };
};

async function leer(request: Request) {
	soloEnDesarrollo();
	const formulario = await request.formData();
	const texto = (campo: string) => String(formulario.get(campo) ?? '').trim();
	const id = Number(texto('id'));
	return { texto, id: Number.isInteger(id) && id > 0 ? id : 0 };
}

const resultado = (ok: boolean, mensaje: string) =>
	ok ? { mensaje } : fail(404, { error: 'El registro ya no está disponible.' });

export const actions = {
	aprobar: async ({ request }) => {
		const { id } = await leer(request);
		return resultado(await aprobarSolicitud(id), 'Solicitud aprobada y publicada.');
	},
	rechazar: async ({ request }) => {
		const { id, texto } = await leer(request);
		const motivo = texto('motivo');
		if (motivo.length < 5 || motivo.length > 500)
			return fail(400, { error: 'El motivo debe tener entre 5 y 500 caracteres.' });
		return resultado(await rechazarSolicitud(id, motivo), 'Solicitud rechazada.');
	},
	editar: async ({ request }) => {
		const { id, texto } = await leer(request);
		const precio = Number(texto('precio'));
		const estado = ESTADOS_CASA.find((e) => e === texto('estado'));
		const descripcion = texto('descripcion');
		if (
			!Number.isFinite(precio) ||
			precio < 1 ||
			precio > 999_999_999 ||
			!estado ||
			descripcion.length < 20
		)
			return fail(400, { error: 'Revisa el precio, el estado y la descripción (mínimo 20).' });
		return resultado(
			await actualizarCasa(id, { precio, estado, descripcion }),
			'Inmueble actualizado.'
		);
	},
	eliminar: async ({ request }) => {
		const { id } = await leer(request);
		return resultado(await eliminarCasa(id), 'Inmueble eliminado.');
	}
} satisfies Actions;
