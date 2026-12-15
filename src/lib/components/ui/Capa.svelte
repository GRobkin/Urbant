<!-- La misma firma en toda foto: precio y dirección a la izquierda, datos a la derecha -->
<script lang="ts">
	import { formatearPrecio } from '#lib/formato.ts';
	import type { Casa, Solicitud } from '#lib/types.ts';
	import Datos from './Datos.svelte';

	let {
		casa,
		titulo = 'h2',
		grande = false
	}: { casa: Casa | Solicitud; titulo?: 'h1' | 'h2'; grande?: boolean } = $props();
</script>

<div class="capa" class:grande>
	<div>
		<p class="precio">{formatearPrecio(casa.precio, casa.operacion)}</p>
		<svelte:element this={titulo} class="lugar">
			{casa.direccion}, {casa.departamento}
		</svelte:element>
	</div>
	<Datos {casa} />
</div>

<style>
	.capa {
		position: absolute;
		inset: auto 0 0;
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: end;
		gap: 1rem 2rem;
		padding: 7rem 1.5rem 1.25rem;
		background: linear-gradient(transparent, rgb(8 20 38 / 0.7) 50%, rgb(8 20 38 / 0.92));
		color: #fff;
		text-align: left;
	}
	.precio {
		font-family: var(--font-serif);
		font-size: 2.25rem;
		line-height: 1.1;
	}
	.capa :global(.datos) {
		position: static;
		padding: 0;
		background: none;
	}
	.capa :global(.datos ul) {
		justify-content: flex-start;
		gap: 1rem 1.25rem;
		font-size: 0.75rem;
	}
	.capa :global(.datos li span span) {
		font-size: 1.5rem;
	}
	.capa :global(.datos svg) {
		width: 1.25rem;
		height: 1.25rem;
	}
	@media (min-width: 60rem) {
		.grande {
			padding: 10rem var(--margen) 1.75rem;
		}
		.grande .precio {
			font-size: clamp(2.5rem, 3.6vw, 3.5rem);
		}
		.grande .lugar {
			font-size: 1.25rem;
		}
		.grande :global(.datos ul) {
			gap: 1rem clamp(1.5rem, 3.5vw, 3.5rem);
			font-size: 0.95rem;
		}
		.grande :global(.datos li span span) {
			font-size: 2.4rem;
		}
		.grande :global(.datos svg) {
			width: 1.75rem;
			height: 1.75rem;
		}
	}
</style>
