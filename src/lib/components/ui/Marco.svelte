<!-- Cabecera y estilos comunes de D -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import sello from '#lib/assets/sello.svg';

	let { children }: { children: Snippet } = $props();
	const enlaces = [
		['/catalogo?operacion=venta', 'Comprar'],
		['/catalogo?operacion=alquiler', 'Alquilar'],
		['/solicitudes/nueva', 'Publicar'],
		['/login', 'Ingresar']
	];
	const PIE = [
		['/catalogo?operacion=venta', 'En venta'],
		['/catalogo?operacion=alquiler', 'En alquiler'],
		['/catalogo?garaje=si', 'Con garaje'],
		['/solicitudes/nueva', 'Publicar inmueble'],
		['/login', 'Ingresar'],
		['/registro', 'Crear cuenta']
	] as const;
	const actual = $derived(page.url.pathname + page.url.search);
	// Dónde vuelve cada pantalla interior si se entró directo
	const SALIDAS: Record<string, string> = {
		'/catalogo/[id]': '/',
		'/funcionario/inmuebles/[id]': '/funcionario?seccion=inmuebles'
	};
	const salida = $derived(SALIDAS[page.route.id ?? '']);

	// Volver atrás conserva el punto del recorrido
	let hayAnterior = false;
	afterNavigate(({ from }) => (hayAnterior = !!from));
	function volver(e: MouseEvent) {
		if (!hayAnterior) return;
		e.preventDefault();
		history.back();
	}
</script>

<div class="d">
	<header>
		<div class="izquierda">
			<a class="marca" href="/">
				<!-- El isotipo del equipo (docs/logo.png) como sello -->
				<svg viewBox="0 0 96 96" aria-hidden="true">
					<defs>
						<linearGradient id="sello" x1="0" y1="0" x2="1" y2="1">
							<stop offset="0" stop-color="#1b3a66" />
							<stop offset="1" stop-color="#0a1a33" />
						</linearGradient>
					</defs>
					<rect class="fondo" width="96" height="96" rx="28" />
					<rect class="filo" x="3.5" y="3.5" width="89" height="89" rx="24.5" />
					<g class="edificios">
						<path d="M23 71V52L37 43V71Z" />
						<path d="M40.500 71V32L57 21V71Z" />
						<path d="M60.500 36L74 43.500V71H60.500Z" />
					</g>
					<path class="puerta" d="M65 50.500L70 53.300V71H65Z" />
				</svg>
				<span>Urbant</span>
			</a>
			{#if salida}
				<a class="accion volver" href={salida} onclick={volver}>
					<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>Volver
				</a>
			{/if}
		</div>
		<nav>
			{#each enlaces as [href, texto] (href)}
				<a {href} aria-current={actual === href ? 'page' : undefined}>{texto}</a>
			{/each}
		</nav>
	</header>
	<main>{@render children()}</main>
	<footer>
		<div class="alto">
			<a class="logo" href="/"><img src={sello} alt="" />Urbant</a>
			<nav aria-label="Pie de página">
				{#each PIE as [href, texto] (href)}<a {href}>{texto}</a>{/each}
			</nav>
		</div>
		<div class="legal">
			<p>© 2026 Inmobiliaria Urbant · Proyecto académico</p>
			<button type="button" onclick={() => scrollTo({ top: 0, behavior: 'smooth' })}>
				Volver arriba
				<span
					><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" /></svg
					></span
				>
			</button>
		</div>
	</footer>
</div>

<style>
	.d {
		--margen: clamp(1rem, 3.5vw, 3.5rem);
		--cabecera: 5rem;
		min-height: 100vh;
		background: var(--color-fondo);
		color: var(--color-marca);
	}
	header {
		position: sticky;
		top: 0;
		z-index: 2;
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 2rem;
		justify-content: space-between;
		align-items: center;
		align-content: center;
		height: var(--cabecera);
		padding: 0 var(--margen);
		background: #fff;
		/* separa la cabecera de la página sin partirla con un bloque de color */
		border-bottom: 1px solid #0e2a4f17;
		box-shadow: 0 6px 22px rgb(8 20 38 / 0.07);
	}
	.izquierda {
		display: flex;
		align-items: center;
		gap: 1.5rem;
	}
	.marca {
		display: flex;
		align-items: center;
		gap: 0.65rem;
		font-family: var(--font-serif);
		font-size: 1.65rem;
		line-height: 1;
		letter-spacing: 0.015em;
	}
	.marca svg {
		width: 2.125rem;
		height: 2.125rem;
		filter: drop-shadow(0 4px 7px rgb(10 26 51 / 0.2));
	}
	.fondo {
		fill: url(#sello);
	}
	.filo {
		fill: none;
		stroke: #c9a45c;
		stroke-opacity: 0.55;
		stroke-width: 1.5;
	}
	.edificios path {
		fill: #f7f5f0;
		transition: translate 0.45s cubic-bezier(0.2, 0.7, 0.2, 1);
	}
	.puerta {
		fill: #c9a45c;
		transition: translate 0.45s cubic-bezier(0.2, 0.7, 0.2, 1) 0.08s;
	}
	/* Al pasar el cursor los edificios se asoman uno tras otro */
	.marca:hover .edificios path,
	.marca:hover .puerta {
		translate: 0 -3px;
	}
	.edificios path:nth-child(2) {
		transition-delay: 0.05s;
	}
	.edificios path:nth-child(3) {
		transition-delay: 0.1s;
	}
	.marca:hover .puerta {
		transition-delay: 0.12s;
	}
	.marca:hover .edificios path:nth-child(3) {
		translate: 0 -3px;
	}
	header nav {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		font-weight: 600;
		font-size: 0.95rem;
	}
	header nav a {
		display: flex;
		align-items: center;
		height: 2.75rem;
		padding: 0 1.1rem;
		border: 1px solid transparent;
		border-radius: 6px;
		transition:
			background-color 0.2s,
			border-color 0.2s;
	}
	header nav a:hover,
	header nav a[aria-current] {
		background: #0e2a4f12;
	}
	/* Publicar es la acción principal; Ingresar, la secundaria */
	header nav a[href='/solicitudes/nueva'] {
		margin-left: 0.75rem;
		border-color: #0e2a4f45;
	}
	header nav a[href='/login'] {
		background: var(--color-marca);
		color: #fff;
	}
	header nav a[href='/solicitudes/nueva']:hover,
	header nav a[href='/solicitudes/nueva'][aria-current] {
		border-color: var(--color-marca);
	}
	header nav a[href='/login']:hover {
		background: #1b4075;
	}
	/* Línea bajo la foto: lo esencial en serif */
	:global(.d .pie) {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 2rem;
		justify-content: space-between;
		align-items: baseline;
		padding: 1.5rem var(--margen) 1.75rem;
		font-family: var(--font-serif);
		font-size: clamp(1.4rem, 2.4vw, 2.25rem);
		line-height: 1.15;
	}
	:global(.d .campo) {
		display: grid;
		gap: 0.45rem;
		min-width: 0;
		font-size: 0.85rem;
		font-weight: 600;
	}
	:global(.d .campo :is(input, select, textarea)) {
		width: 100%;
		background-color: #fff;
		border: 1px solid #0e2a4f26;
		border-radius: 3px;
		padding: 0.75rem 0.9rem;
		color: inherit;
		font-size: 1rem;
		font-weight: 500;
	}
	:global(.d .campo select) {
		padding-right: 2.5rem;
	}
	:global(.d .campo :is(input, select, textarea):focus) {
		outline: 2px solid var(--color-marca);
		outline-offset: -1px;
		box-shadow: none;
	}
	:global(.d .accion) {
		display: inline-flex;
		justify-content: center;
		align-items: center;
		gap: 0.5rem;
		justify-self: start;
		min-height: 3rem;
		padding: 0 1.5rem;
		border: 1px solid #0e2a4f45;
		border-radius: 6px;
		font-weight: 700;
		font-size: 0.95rem;
		cursor: pointer;
		transition:
			background-color 0.2s,
			border-color 0.2s,
			translate 0.2s;
	}
	:global(.d .accion:hover) {
		border-color: var(--color-marca);
		background: #0e2a4f0d;
	}
	:global(.d .accion:active) {
		translate: 0 1px;
	}
	:global(.d .accion.principal) {
		border-color: var(--color-marca);
		background: var(--color-marca);
		color: #fff;
	}
	:global(.d .accion.principal:hover) {
		border-color: #1b4075;
		background: #1b4075;
	}
	:global(.d .accion svg) {
		width: 1rem;
		height: 1rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 2.25;
		transition: translate 0.2s;
	}
	:global(.d .accion:hover svg) {
		translate: -3px 0;
	}
	header :global(.volver) {
		min-height: 2.75rem;
		padding: 0 1.1rem 0 0.85rem;
	}

	/* Desplegable propio donde el navegador lo permite; en el resto queda el nativo */
	@supports (appearance: base-select) {
		:global(.d select),
		:global(.d select::picker(select)) {
			appearance: base-select;
		}
		:global(.d select) {
			align-items: center;
			min-height: 3rem;
			padding-inline: 0.9rem 2.5rem;
			border-radius: 6px;
		}
		:global(.d select::picker-icon) {
			display: none;
		}
		:global(.d select::picker(select)) {
			margin-block: 0.4rem;
			padding: 0.4rem;
			border: 1px solid #0e2a4f1f;
			border-radius: 10px;
			background: #fff;
			box-shadow: 0 18px 40px rgb(8 20 38 / 0.18);
			/* seis opciones y media nunca: la lista se detiene siempre en una opción entera */
			max-height: min(18.55rem, 50svh);
			overflow-y: auto;
			scroll-snap-type: y mandatory;
			scroll-padding-block: 0.4rem;
			scrollbar-width: thin;
			scrollbar-color: #c9a45c transparent;
		}
		:global(.d option) {
			flex: none;
			scroll-snap-align: start;
		}
		:global(.d option) {
			min-height: 2.5rem;
			gap: 1.5rem;
			justify-content: space-between;
			padding: 0 0.8rem;
			border-radius: 6px;
			color: var(--color-marca);
			font-weight: 500;
			cursor: pointer;
		}
		:global(.d option::checkmark) {
			order: 1;
			color: var(--color-arena);
		}
		:global(.d option:hover),
		:global(.d option:focus-visible) {
			background: #0e2a4f12;
			outline: none;
		}
		:global(.d option:checked) {
			background: var(--color-marca);
			color: #fff;
		}
	}
	@media (max-width: 30rem) {
		.d {
			--cabecera: 7.25rem;
		}
		header nav {
			width: 100%;
			justify-content: space-between;
			gap: 0.25rem;
			font-size: 0.85rem;
		}
		header nav a {
			height: 2.75rem;
			padding: 0 0.7rem;
		}
		header nav a[href='/solicitudes/nueva'] {
			margin-left: 0;
		}
	}

	/* Volver: una sola pieza, con la flecha concéntrica en su extremo */
	header :global(.accion.volver) {
		gap: 0.6rem;
		min-height: 2.5rem;
		padding: 0 1.15rem 0 0.25rem;
		border: 1px solid #0e2a4f17;
		border-radius: 999px;
		background: #f3f5f8;
		font-size: 0.9rem;
		transition:
			background-color 0.25s,
			color 0.25s;
	}
	header :global(.accion.volver svg) {
		box-sizing: border-box;
		width: 2rem;
		height: 2rem;
		padding: 0.55rem;
		border-radius: 50%;
		background: #fff;
		box-shadow: 0 2px 6px rgb(8 20 38 / 0.14);
		stroke: var(--color-marca);
		translate: none;
	}
	header :global(.accion.volver:hover) {
		border-color: var(--color-marca);
		background: var(--color-marca);
		color: #fff;
	}
	header :global(.accion.volver:hover svg) {
		translate: none;
	}

	/* En celular: marca y Volver en los extremos; las cuatro entradas en una sola barra pareja */
	@media (max-width: 30rem) {
		.d {
			--cabecera: 8rem;
		}
		header {
			align-content: center;
			gap: 0.75rem;
		}
		.izquierda {
			justify-content: space-between;
			width: 100%;
		}
		header nav {
			display: grid;
			grid-template-columns: repeat(4, minmax(0, 1fr));
			gap: 0.25rem;
			padding: 0.25rem;
			border-radius: 12px;
			background: #f3f5f8;
		}
		header nav a,
		header nav a[href='/solicitudes/nueva'] {
			justify-content: center;
			height: 2.75rem;
			margin: 0;
			padding: 0;
			border: 0;
			border-radius: 9px;
		}
		header nav a[aria-current],
		header nav a[href='/solicitudes/nueva'] {
			background: #fff;
			box-shadow: 0 2px 8px rgb(8 20 38 / 0.1);
		}
		header nav a[href='/login'] {
			background: var(--color-marca);
		}
	}

	/* Pie: liviano, una línea de marca y enlaces sobre blanco */
	.d {
		display: flex;
		flex-direction: column;
	}
	main {
		flex: 1;
	}
	footer {
		padding: 0 var(--margen);
		border-top: 1px solid #0e2a4f14;
		background: #fff;
	}
	.alto {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: 1rem 3rem;
		padding: 1.5rem 0;
	}
	.logo {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		min-height: 2.75rem;
		font-family: var(--font-serif);
		font-size: 1.35rem;
		line-height: 1;
	}
	.logo img {
		width: 1.75rem;
		height: 1.75rem;
	}
	footer nav {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0 2rem;
		font-size: 0.9rem;
		font-weight: 600;
	}
	footer nav a {
		display: flex;
		align-items: center;
		min-height: 2.75rem;
		text-decoration: underline 2px transparent;
		text-underline-offset: 0.55em;
		color: var(--color-texto-suave);
		transition:
			color 0.2s,
			text-decoration-color 0.2s;
	}
	/* Un filete separa mirar propiedades de las acciones propias */
	footer nav a:nth-child(4) {
		position: relative;
		margin-left: 1rem;
	}
	footer nav a:nth-child(4)::before {
		content: '';
		position: absolute;
		left: -1.5rem;
		width: 1px;
		height: 1.1rem;
		background: #0e2a4f26;
	}
	footer nav a:hover {
		color: var(--color-marca);
		text-decoration-color: #c9a45c;
	}
	.legal {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: 0.75rem 2rem;
		padding: 0.9rem 0;
		border-top: 1px solid #0e2a4f0f;
		color: var(--color-texto-suave);
		font-size: 0.8rem;
	}
	/* Volver arriba: la misma pieza que Volver, con la flecha en su extremo */
	.legal button {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		min-height: 2.75rem;
		padding: 0 0.3rem 0 1.15rem;
		border: 1px solid #0e2a4f17;
		border-radius: 999px;
		background: #f3f5f8;
		color: var(--color-marca);
		font-size: 0.85rem;
		font-weight: 700;
		cursor: pointer;
		transition:
			background-color 0.25s,
			color 0.25s;
	}
	.legal button:hover {
		border-color: var(--color-marca);
		background: var(--color-marca);
		color: #fff;
	}
	.legal button span {
		display: grid;
		place-items: center;
		overflow: hidden;
		width: 2.1rem;
		height: 2.1rem;
		border-radius: 50%;
		background: #fff;
		box-shadow: 0 2px 6px rgb(8 20 38 / 0.14);
	}
	.legal svg {
		width: 1rem;
		height: 1rem;
		fill: none;
		stroke: var(--color-marca);
		stroke-width: 2.25;
		stroke-linecap: round;
		stroke-linejoin: round;
		transition: translate 0.25s;
	}
	.legal button:hover svg {
		translate: 0 -2px;
	}
	/* En celular: dos columnas parejas de enlaces y el botón a lo ancho */
	@media (max-width: 40rem) {
		.alto {
			flex-direction: column;
			align-items: stretch;
			gap: 0.75rem;
			padding: 1.25rem 0 1rem;
		}
		.logo {
			align-self: center;
		}
		footer nav {
			display: grid;
			grid-template-columns: 1fr 1fr;
			grid-template-rows: repeat(3, auto);
			grid-auto-flow: column;
			column-gap: 1rem;
		}
		footer nav a {
			justify-content: center;
		}
		footer nav a:nth-child(4) {
			margin: 0;
		}
		footer nav a:nth-child(4)::before {
			display: none;
		}
		.legal {
			flex-direction: column-reverse;
			padding: 1rem 0 1.25rem;
			text-align: center;
		}
		.legal button {
			min-height: 3rem;
		}
	}

	/* Cabecera más baja en celular: más pantalla para las fotos */
	@media (max-width: 30rem) {
		.d {
			--cabecera: 7rem;
		}
		header {
			gap: 0.5rem;
		}
		.marca {
			font-size: 1.45rem;
		}
		.marca svg {
			width: 1.875rem;
			height: 1.875rem;
		}
	}
</style>
