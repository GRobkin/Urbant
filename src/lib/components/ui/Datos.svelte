<!-- Datos con íconos sobre la foto, abajo a la derecha. El padre debe ser position: relative -->
<script lang="ts">
	import Atributos from '#lib/components/Atributos.svelte';
	import type { ComponentProps } from 'svelte';

	let { casa }: { casa: ComponentProps<typeof Atributos> } = $props();
</script>

<div class="datos">
	<Atributos
		tipo={casa.tipo}
		dormitorios={casa.dormitorios}
		banos={casa.banos}
		areaM2={casa.areaM2}
		garajeAutos={casa.garajeAutos}
	/>
</div>

<style>
	.datos {
		position: absolute;
		right: 0;
		bottom: 0;
		max-width: 100%;
		padding: 9rem var(--margen) 1.5rem 31rem;
		background: radial-gradient(
			100% 100% at 100% 100%,
			rgb(8 20 38 / 0.9),
			rgb(8 20 38 / 0.84) 60%,
			rgb(8 20 38 / 0.55) 80%,
			transparent 100%
		);
		pointer-events: none;
	}
	.datos :global(ul) {
		justify-content: flex-end;
		gap: 1rem clamp(1.5rem, 4vw, 4rem);
		color: #fff;
		font-size: 0.95rem;
		animation: subir 0.5s both;
	}
	@keyframes -global-subir {
		from {
			opacity: 0;
			translate: 0 0.6rem;
		}
	}
	.datos :global(li) {
		flex-direction: column;
		align-items: flex-start;
		gap: 0.4rem;
	}
	.datos :global(li span span) {
		display: block;
		color: #fff;
		font-family: var(--font-serif);
		font-weight: 400;
		font-size: clamp(1.5rem, 2.6vw, 2.5rem);
		line-height: 1;
	}
	.datos :global(svg) {
		width: 1.75rem;
		height: 1.75rem;
		color: #ecd2a0;
		filter: drop-shadow(0 1px 3px rgb(8 20 38 / 0.6));
	}
	@media (max-width: 60rem) {
		.datos {
			left: 0;
			padding: 7rem 1rem 1rem;
			background: linear-gradient(transparent, rgb(8 20 38 / 0.65) 45%, rgb(8 20 38 / 0.85));
		}
		.datos :global(ul) {
			justify-content: space-between;
			gap: 0.75rem;
			font-size: 0.75rem;
		}
	}
</style>
