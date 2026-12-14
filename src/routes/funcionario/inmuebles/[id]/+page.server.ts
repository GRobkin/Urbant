import { error, fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { soloEnDesarrollo } from '#lib/server/acceso.ts';
import { actualizarCasa, buscarCasa } from '#lib/server/datos.ts';
import { leerPropiedad, validarPropiedad } from '#lib/server/validacion.ts';

const aId = (texto: string) => (/^\d{1,15}$/.test(texto) ? Number(texto) : 0);

export const load: PageServerLoad = async ({ params }) => {
	soloEnDesarrollo();
	const casa = await buscarCasa(aId(params.id));
	if (!casa) error(404, 'Este inmueble no existe.');
	return { casa };
};

export const actions = {
	default: async ({ request, params }) => {
		soloEnDesarrollo();
		const valores = leerPropiedad(await request.formData());
		const { errores, datos } = validarPropiedad(valores);
		if (Object.keys(errores).length > 0) return fail(400, { errores, valores });

		if (!(await actualizarCasa(aId(params.id), datos))) error(404, 'Este inmueble no existe.');
		return { guardado: true };
	}
} satisfies Actions;
