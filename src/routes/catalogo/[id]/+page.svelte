<script lang="ts">
	import Icono from '#lib/components/Icono.svelte';
	import { formatearPrecio, fotoEnTamano, tipoYOperacion } from '#lib/formato.ts';
	import Capa from '#lib/components/ui/Capa.svelte';
	import Rasgos from '#lib/components/ui/Rasgos.svelte';

	let { data } = $props();
	let c = $derived(data.casa);
</script>

<svelte:head>
	<title>{c.direccion} · Urbant</title>
</svelte:head>

<div class="foto">
	<img src={fotoEnTamano(c.foto, 1900)} alt="Foto de {c.direccion}" />
	<Capa casa={c} titulo="h1" grande />
</div>
<section>
	<div>
		<p class="clase">
			<strong>{tipoYOperacion(c.tipo, c.operacion)}</strong>
			<span><Icono nombre="ubicacion" class="size-5" />{c.ciudad}</span>
		</p>
		<p class="texto">{c.descripcion}</p>
	</div>
	{#if c.caracteristicas.length}<Rasgos rasgos={c.caracteristicas} />{/if}
	{#if data.otras.length}
		<ul class="otras">
			{#each data.otras as o (o.id)}
				<li>
					<a href="/catalogo/{o.id}">
						<img src={fotoEnTamano(o.foto, 700)} alt="" loading="lazy" />
						<span><strong>{formatearPrecio(o.precio, o.operacion)}</strong>{o.ciudad}</span>
					</a>
				</li>
			{/each}
		</ul>
	{/if}
</section>

<style>
	.foto {
		position: relative;
		height: max(26rem, calc(100svh - var(--cabecera)));
	}
	img {
		position: absolute;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	/* Corte limpio: debajo de la foto vuelve el fondo claro, con los mismos márgenes */
	section {
		display: grid;
		gap: 2rem 4rem;
		padding: 3.5rem var(--margen) 4.5rem;
	}
	.clase {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.6rem 1.25rem;
		margin-bottom: 1.5rem;
	}
	.clase strong {
		font-family: var(--font-serif);
		font-weight: 400;
		font-size: 1.35rem;
		line-height: 1;
	}
	.clase span {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		color: var(--color-texto-suave);
		font-size: 1.05rem;
		letter-spacing: 0.02em;
	}
	.clase :global(svg) {
		color: #a8823f;
	}
	.texto {
		max-width: 34ch;
		font-family: var(--font-serif);
		font-size: clamp(1.6rem, 2.6vw, 2.5rem);
		line-height: 1.25;
		text-wrap: balance;
	}
	section :global(.rasgos) {
		gap: 1rem 3rem;
	}
	section :global(.rasgos li) {
		display: flex;
		align-items: center;
		gap: 0.85rem;
		max-width: none;
		text-align: left;
	}
	section :global(.rasgos svg) {
		width: 2.75rem;
		stroke: #a8823f;
	}
	@media (min-width: 30rem) {
		.clase span {
			padding-left: 1.25rem;
			border-left: 1px solid #a8823f;
		}
	}
	@media (min-width: 60rem) {
		section {
			grid-template-columns: minmax(0, 1fr) auto;
			align-items: end;
		}
		section :global(.rasgos) {
			max-width: 40vw;
			justify-content: flex-end;
			padding-bottom: 0.25rem;
		}
	}

	/* Sobre el gris, el texto resalta por tamaño y peso; cada característica en su ficha blanca */
	section .clase strong {
		padding: 0.55rem 1rem 0.65rem;
		border-radius: 6px;
		background: var(--color-marca);
		color: #fff;
		font-size: 1.15rem;
	}
	section .clase span {
		border: 0;
		padding: 0;
		color: var(--color-marca);
		font-weight: 600;
	}
	section .texto {
		max-width: 28ch;
		color: #081426;
		font-size: clamp(1.9rem, 3.4vw, 3.25rem);
		line-height: 1.18;
	}
	section :global(.rasgos li) {
		padding: 1rem 1.5rem 1rem 1.15rem;
		border-radius: 10px;
		background: #fff;
		box-shadow: 0 10px 28px rgb(8 20 38 / 0.09);
		font-size: 1.05rem;
	}
	section :global(.rasgos) {
		gap: 1rem;
	}
	section :global(.rasgos svg) {
		width: 2.5rem;
	}
	/* Las características, centradas a la altura de la descripción */
	@media (min-width: 60rem) {
		section {
			grid-template-columns: minmax(0, 1fr) auto;
			row-gap: 0;
			align-items: center;
		}
		section > div {
			display: contents;
		}
		section .clase {
			grid-column: 1 / -1;
		}
		section :global(.rasgos) {
			align-self: center;
			padding: 0;
		}
	}
	.otras {
		grid-column: 1 / -1;
	}
	.otras {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
		gap: 1rem;
		margin-top: 3rem;
		padding-top: 3rem;
		border-top: 1px solid #0e2a4f1f;
	}
	.otras a {
		position: relative;
		display: block;
		aspect-ratio: 16 / 10;
		overflow: hidden;
		border-radius: 8px;
		color: #fff;
	}
	.otras img {
		transition: scale 0.4s;
	}
	.otras a:hover img {
		scale: 1.05;
	}
	.otras span {
		position: absolute;
		inset: auto 0 0;
		display: grid;
		padding: 3rem 1.1rem 1rem;
		background: linear-gradient(transparent, rgb(8 20 38 / 0.9));
	}
	.otras strong {
		font-family: var(--font-serif);
		font-weight: 400;
		font-size: 1.5rem;
	}
	/* En celular: características en dos columnas iguales, centradas */
	@media (max-width: 40rem) {
		section {
			gap: 1.75rem;
			padding-block: 2rem 3rem;
		}
		section :global(.rasgos) {
			display: grid;
			grid-template-columns: 1fr 1fr;
			gap: 0.75rem;
		}
		section :global(.rasgos li) {
			flex-direction: column;
			justify-content: center;
			gap: 0.6rem;
			padding: 1.1rem 0.75rem;
			font-size: 0.95rem;
			text-align: center;
		}
		section :global(.rasgos li:last-child:nth-child(odd)) {
			grid-column: 1 / -1;
		}
		.otras {
			margin-top: 0.5rem;
			padding-top: 1.75rem;
		}
	}
	/* Bordes redondeados en las características */
	section :global(.rasgos li) {
		padding-inline: 1.5rem 1.75rem;
		border-radius: 999px;
	}
	@media (max-width: 40rem) {
		section :global(.rasgos li) {
			padding-inline: 0.75rem;
			border-radius: 1.75rem;
		}
	}
	/* Características más chicas; el resto de la ficha no cambia */
	section :global(.rasgos) {
		gap: 0.65rem;
	}
	section :global(.rasgos li) {
		gap: 0.55rem;
		padding: 0.6rem 1.15rem 0.6rem 0.95rem;
		box-shadow: 0 6px 18px rgb(8 20 38 / 0.07);
		font-size: 0.9rem;
	}
	section :global(.rasgos svg) {
		width: 1.5rem;
		stroke-width: 1.3;
	}
	@media (max-width: 40rem) {
		section :global(.rasgos li) {
			flex-direction: row;
			gap: 0.55rem;
			padding: 0.7rem 0.75rem;
			border-radius: 999px;
		}
	}
	/* Tamaño intermedio: ni las fichas grandes ni las diminutas */
	section :global(.rasgos) {
		gap: 0.85rem;
	}
	section :global(.rasgos li) {
		gap: 0.75rem;
		padding: 0.9rem 1.6rem 0.9rem 1.3rem;
		font-size: 1.05rem;
	}
	section :global(.rasgos svg) {
		width: 2rem;
		stroke-width: 1.2;
	}
	@media (max-width: 40rem) {
		section :global(.rasgos li) {
			gap: 0.6rem;
			padding: 0.85rem 0.75rem;
			font-size: 0.95rem;
		}
		section :global(.rasgos svg) {
			width: 1.75rem;
		}
	}
	/* Tipo y ciudad: un renglón discreto con un filete dorado en medio */
	section .clase {
		flex-direction: row;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.9rem;
		margin-bottom: 1rem;
	}
	section .clase :is(strong, span) {
		height: auto;
		padding: 0;
		border: 0;
		border-radius: 0;
		background: none;
		box-shadow: none;
		font-family: var(--font-sans);
		font-size: 1rem;
		line-height: 1.3;
	}
	section .clase strong {
		color: var(--color-marca);
		font-weight: 700;
	}
	section .clase span {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		padding-left: 0.9rem;
		border-left: 1px solid #a8823f;
		color: var(--color-texto-suave);
		font-weight: 600;
	}
	section .clase :global(svg) {
		width: 1.1rem;
		height: 1.1rem;
	}
</style>
