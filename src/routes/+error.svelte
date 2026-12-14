<script lang="ts">
	import { page } from '$app/state';

	let mensaje = $derived(
		page.status === 404 && page.error?.message === 'Not Found'
			? 'La página que buscas no existe.'
			: page.status >= 500
				? 'Algo falló de nuestro lado. Vuelve a intentarlo en unos minutos.'
				: page.error?.message
	);
</script>

<svelte:head>
	<title>Error {page.status} · Urbant</title>
</svelte:head>

<div class="vista">
	<p class="numero">{page.status}</p>
	<h1>{mensaje}</h1>
	<a class="accion principal" href="/catalogo">Ir al catálogo</a>
</div>

<style>
	.vista {
		display: grid;
		place-content: center;
		justify-items: center;
		gap: 1.5rem;
		min-height: calc(100svh - var(--cabecera));
		padding: 3rem var(--margen);
		text-align: center;
	}
	.numero {
		font-family: var(--font-serif);
		font-size: clamp(5rem, 14vw, 10rem);
		line-height: 1;
	}
	h1 {
		max-width: 26ch;
		font-family: var(--font-serif);
		font-size: clamp(1.5rem, 3vw, 2.25rem);
		line-height: 1.2;
	}
	.vista a {
		justify-self: center;
	}
</style>
