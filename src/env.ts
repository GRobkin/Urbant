import { defineEnvVars } from '@sveltejs/kit/env';

// Variables privadas: solo el servidor las puede leer. Son opcionales:
// sin ellas la aplicación usa los datos de ejemplo en memoria.
const opcional = (valor: string | undefined) => valor?.trim() || undefined;

export const variables = defineEnvVars({
	SUPABASE_URL: { schema: opcional },
	SUPABASE_SECRET_KEY: { schema: opcional }
});
