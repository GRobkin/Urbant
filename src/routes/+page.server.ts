import type { PageServerLoad } from './$types';
import { listarCasas } from '#lib/server/datos.ts';

// GET /  →  recorrido por los inmuebles disponibles
export const load: PageServerLoad = async () => ({
	casas: (await listarCasas()).filter((c) => c.estado === 'disponible')
});
