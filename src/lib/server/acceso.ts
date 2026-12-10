import { error } from '@sveltejs/kit';
import { dev } from '$app/env';

// Sin autenticación todavía: el área de funcionarios solo existe en desarrollo local.
// Se reemplaza por el control de rol cuando se conecte el inicio de sesión.
export function soloEnDesarrollo() {
	if (!dev) error(404, 'Not Found');
}
