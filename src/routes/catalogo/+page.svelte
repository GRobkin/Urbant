<script lang="ts">
	import { fotoEnTamano } from '#lib/formato.ts';
	import Filtros from '#lib/components/ui/Filtros.svelte';
	import Capa from '#lib/components/ui/Capa.svelte';

	let { data } = $props();
</script>

<svelte:head>
	<title>Catálogo · Urbant</title>
</svelte:head>

<div class="filtro">
	<Filtros filtros={data.filtros} />
</div>
<div class="lista">
	{#each data.casas as c, i (c.id)}
		<a class="pieza" href="/catalogo/{c.id}">
			<div class="foto">
				<img
					src={fotoEnTamano(c.foto, 1600)}
					alt="Foto de {c.direccion}"
					loading={i < 3 ? 'eager' : 'lazy'}
				/>
				<Capa casa={c} grande={data.casas.length === 1} />
			</div>
		</a>
	{:else}
		<div class="vacio">
			<p>No hay propiedades con esos filtros.</p>
			<a class="accion principal" href="/catalogo">Quitar filtros</a>
		</div>
	{/each}
</div>

<style>
	.filtro {
		padding: 1.5rem var(--margen);
	}
	.lista {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 1.5rem;
		padding: 0 var(--margen) 5rem;
	}
	.foto {
		position: relative;
		overflow: hidden;
		height: 26rem;
		border-radius: 3px;
	}
	img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: scale 0.8s cubic-bezier(0.2, 0.7, 0.1, 1);
	}
	.pieza:hover img {
		scale: 1.04;
	}
	@media (min-width: 60rem) {
		.lista {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		/* Con cantidad impar, la primera ocupa el ancho y no queda un hueco */
		.pieza:first-child:nth-last-child(odd) {
			grid-column: 1 / -1;
		}
		.pieza:first-child:nth-last-child(odd):not(:only-child) .foto {
			height: max(24rem, 60svh);
		}
	}
	/* Un solo resultado llena la pantalla */
	.pieza:only-child .foto {
		height: max(26rem, calc(100svh - var(--cabecera) - 11.5rem));
	}
	.lista:has(> .pieza:only-child) {
		padding-bottom: 1.5rem;
	}
	@media (min-width: 96rem) {
		.pieza:only-child .foto {
			height: max(26rem, calc(100svh - var(--cabecera) - 7.5rem));
		}
	}
	.vacio {
		grid-column: 1 / -1;
		display: grid;
		place-content: center;
		justify-items: center;
		gap: 2rem;
		min-height: 55svh;
		text-align: center;
	}
	.vacio p {
		max-width: 18ch;
		font-family: var(--font-serif);
		font-size: clamp(2rem, 4vw, 3.25rem);
		line-height: 1.15;
		text-wrap: balance;
	}
	.vacio a {
		justify-self: center;
	}
</style>
