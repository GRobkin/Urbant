<!-- D: la foto manda. Al bajar, una foto se funde en la siguiente. -->
<script lang="ts">
	import Capa from '#lib/components/ui/Capa.svelte';
	import { fotoEnTamano } from '#lib/formato.ts';

	let { data } = $props();
	let casas = $derived(data.casas);

	let recorrido = $state<HTMLElement>();
	let indice = $state(0);
	let x = $state(0);
	let y = $state(0);
	let casa = $derived(casas[indice]);

	function largo() {
		return recorrido ? recorrido.offsetHeight - window.innerHeight : 0;
	}

	function medir() {
		if (!recorrido || largo() <= 0) return;
		const avance = (recorrido.offsetTop - recorrido.getBoundingClientRect().top) / largo();
		indice = Math.round(Math.min(1, Math.max(0, avance)) * (casas.length - 1));
	}

	// Al volver desde una ficha, la foto sigue donde había quedado
	$effect(() => {
		if (recorrido) requestAnimationFrame(medir);
	});

	function mirar(e: PointerEvent) {
		if (e.pointerType !== 'mouse') return;
		const caja = (e.currentTarget as HTMLElement).getBoundingClientRect();
		x = (e.clientX - caja.left) / caja.width - 0.5;
		y = (e.clientY - caja.top) / caja.height - 0.5;
	}
</script>

<svelte:head>
	<title>Urbant · Inmobiliaria</title>
</svelte:head>

<svelte:window onscroll={medir} onresize={medir} />

{#if casa}
	<section bind:this={recorrido} style="height: {100 + (casas.length - 1) * 60}svh">
		<a
			class="escena"
			href="/catalogo/{casa.id}"
			onpointermove={mirar}
			onpointerleave={() => ((x = 0), (y = 0))}
		>
			<div class="visor">
				{#each casas as c, i (c.id)}
					<div class="hoja" class:visible={i === indice}>
						<img
							src={fotoEnTamano(c.foto, 1900)}
							alt="Foto de {c.direccion}"
							loading={i < 2 ? 'eager' : 'lazy'}
							style="translate: {x * -2.5}% {y * -2.5}%"
						/>
					</div>
				{/each}
				{#key casa.id}<Capa {casa} titulo="h1" grande />{/key}
			</div>
		</a>
	</section>
{:else}
	<p class="aparte">No hay inmuebles disponibles.</p>
{/if}

<style>
	.escena {
		position: sticky;
		top: var(--cabecera);
		height: calc(100svh - var(--cabecera));
		display: grid;
		grid-template-rows: minmax(0, 1fr);
	}
	.visor {
		position: relative;
		overflow: hidden;
	}
	.hoja {
		position: absolute;
		inset: 0;
	}
	img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		scale: 1.14;
		transition:
			translate 0.35s ease-out,
			scale 1.8s cubic-bezier(0.2, 0.7, 0.1, 1);
	}
	.hoja {
		opacity: 0;
		transition: opacity 0.8s ease;
	}
	.visible {
		opacity: 1;
	}
	.visible img {
		scale: 1.07;
	}
	.aparte {
		padding: 2.5rem var(--margen);
	}
</style>
