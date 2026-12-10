import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { listarCasas, obtenerCasa } from '#lib/server/datos.ts';

// GET /catalogo/3  →  ficha de un inmueble disponible
export const load: PageServerLoad = async ({ params }) => {
	const id = /^\d{1,15}$/.test(params.id) ? Number(params.id) : 0;
	const casa = id > 0 ? await obtenerCasa(id) : null;
	if (!casa) error(404, 'Este inmueble no existe o ya no está disponible.');
	const otras = (await listarCasas())
		.filter((o) => o.id !== casa.id && o.estado === 'disponible')
		.slice(0, 3);
	return { casa, otras };
};
