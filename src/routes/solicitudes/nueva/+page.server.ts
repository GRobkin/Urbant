import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { crearSolicitud, listarCasas } from '#lib/server/datos.ts';
import { leerPropiedad, validarPropiedad, type ErroresPropiedad } from '#lib/server/validacion.ts';

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// La foto que acompaña al formulario sale del catálogo
export const load: PageServerLoad = async () => ({
	casas: (await listarCasas()).filter((c) => c.estado === 'disponible')
});

// POST /solicitudes/nueva  →  el cliente envía la solicitud de publicación de su casa
export const actions = {
	default: async ({ request }) => {
		const formulario = await request.formData();
		const texto = (campo: string) => String(formulario.get(campo) ?? '').trim();

		const valores = {
			clienteNombre: texto('clienteNombre'),
			clienteEmail: texto('clienteEmail'),
			...leerPropiedad(formulario)
		};

		// ---- Validación en el servidor ----
		const { errores: erroresPropiedad, datos } = validarPropiedad(valores);
		const errores: ErroresPropiedad & { clienteNombre?: string; clienteEmail?: string } =
			erroresPropiedad;

		if (valores.clienteNombre.length < 3) errores.clienteNombre = 'Ingresa tu nombre completo.';
		if (!EMAIL_VALIDO.test(valores.clienteEmail)) errores.clienteEmail = 'Ingresa un email válido.';

		if (Object.keys(errores).length > 0) {
			// 400 Bad Request: la página recibe los errores y los valores en `form` (ActionData)
			return fail(400, { errores, valores });
		}

		// ---- Datos válidos: se guarda la solicitud ----
		const solicitud = await crearSolicitud({
			...datos,
			clienteNombre: valores.clienteNombre,
			clienteEmail: valores.clienteEmail.toLowerCase()
		});

		return { exito: true, solicitudId: solicitud.id };
	}
} satisfies Actions;
