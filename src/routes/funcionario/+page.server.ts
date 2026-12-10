import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import {
	actualizarCasa,
	aprobarSolicitud,
	eliminarCasa,
	eliminarSolicitud,
	listarCasas,
	listarSolicitudes,
	rechazarSolicitud
} from '#lib/server/datos.ts';
import { soloEnDesarrollo } from '#lib/server/acceso.ts';
import { urlDeFoto } from '#lib/formato.ts';
import type { EstadoCasa, EstadoSolicitud } from '#lib/types.ts';

const ESTADOS_SOLICITUD: EstadoSolicitud[] = ['pendiente', 'aprobada', 'rechazada'];
const ESTADOS_CASA: EstadoCasa[] = ['disponible', 'reservado', 'vendido'];
const FOTO_INVALIDA = 'La foto debe ser una dirección que empiece con https://';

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
		const { id, texto } = await leer(request);
		// La foto es opcional al aprobar
		const foto = texto('foto') ? urlDeFoto(texto('foto')) : undefined;
		if (foto === null) return fail(400, { error: FOTO_INVALIDA });
		return resultado(await aprobarSolicitud(id, foto), 'Solicitud aprobada y publicada.');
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
		const foto = urlDeFoto(texto('foto'));
		if (!foto) return fail(400, { error: FOTO_INVALIDA });
		if (
			!Number.isFinite(precio) ||
			precio < 1 ||
			precio > 999_999_999 ||
			!estado ||
			descripcion.length < 20
		)
			return fail(400, { error: 'Revisa el precio, el estado y la descripción (mínimo 20).' });
		return resultado(
			await actualizarCasa(id, { precio, estado, descripcion, foto }),
			'Inmueble actualizado.'
		);
	},
	eliminarSolicitud: async ({ request }) => {
		const { id } = await leer(request);
		return resultado(await eliminarSolicitud(id), 'Solicitud eliminada.');
	},
	eliminar: async ({ request }) => {
		const { id } = await leer(request);
		return resultado(await eliminarCasa(id), 'Inmueble eliminado.');
	}
} satisfies Actions;
