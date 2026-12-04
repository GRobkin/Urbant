<!-- El filtro GET del catálogo: elegir ya busca. En celular, lo secundario se despliega -->
<script lang="ts">
	import Icono from '#lib/components/Icono.svelte';
	import { etiquetaTipo } from '#lib/formato.ts';
	import { DEPARTAMENTOS } from '#lib/uruguay.ts';
	import type { FiltrosCatalogo } from '#lib/types.ts';

	let { filtros = {} }: { filtros?: FiltrosCatalogo } = $props();

	let grupos = $derived([
		{
			nombre: 'operacion',
			titulo: 'Operación',
			elegido: filtros.operacion ?? '',
			opciones: [
				['', 'Todas'],
				['venta', 'Venta'],
				['alquiler', 'Alquiler']
			]
		},
		{
			nombre: 'tipo',
			titulo: 'Tipo',
			elegido: filtros.tipo ?? '',
			opciones: [['', 'Todos'], ...Object.entries(etiquetaTipo)]
		}
	]);

	let extras = $derived(
		[
			filtros.precioMin,
			filtros.precioMax,
			filtros.dormitorios,
			filtros.conGaraje || undefined
		].filter((x) => x !== undefined).length
	);
	let hayFiltros = $derived(
		extras > 0 || !!(filtros.operacion || filtros.tipo || filtros.departamento)
	);
	let abierto = $state(false);
</script>

<form
	method="GET"
	action="/catalogo"
	data-sveltekit-keepfocus
	data-sveltekit-noscroll
	onchange={(e) => e.currentTarget.requestSubmit()}
>
	{#each grupos as g (g.nombre)}
		<fieldset>
			<legend class="oculto">{g.titulo}</legend>
			{#each g.opciones as [v, t] (v)}
				<label>
					<input type="radio" name={g.nombre} value={v} checked={g.elegido === v} />{t}
				</label>
			{/each}
		</fieldset>
	{/each}
	<select name="departamento" aria-label="Departamento">
		<option value="">Todo Uruguay</option>
		{#each DEPARTAMENTOS as d (d)}
			<option value={d} selected={filtros.departamento === d}>{d}</option>
		{/each}
	</select>
	<button type="button" class="mas" aria-expanded={abierto} onclick={() => (abierto = !abierto)}>
		Más filtros{#if extras}<span>{extras}</span>{/if}
	</button>
	<div class="extras" class:abierto>
		<div class="caja precio" role="group" aria-label="Precio en dólares">
			<span>US$</span>
			<input
				type="number"
				name="precioMin"
				min="0"
				placeholder="Desde"
				aria-label="Precio desde"
				value={filtros.precioMin ?? ''}
			/>
			<i aria-hidden="true">–</i>
			<input
				type="number"
				name="precioMax"
				min="0"
				placeholder="Hasta"
				aria-label="Precio hasta"
				value={filtros.precioMax ?? ''}
			/>
		</div>
		<fieldset class="dormitorios">
			<legend class="oculto">Dormitorios mínimos</legend>
			<span aria-hidden="true" title="Dormitorios"
				><Icono nombre="cama" class="size-5" /><b>Dormitorios</b></span
			>
			{#each ['', 1, 2, 3, 4] as n (n)}
				<label>
					<input
						type="radio"
						name="dormitorios"
						value={n}
						checked={(filtros.dormitorios ?? '') === n}
					/>{n === '' ? 'Todos' : `${n}+`}
				</label>
			{/each}
		</fieldset>
		<div class="fin">
			<label class="caja garaje">
				<input type="checkbox" name="garaje" value="si" checked={filtros.conGaraje} /><Icono
					nombre="auto"
					class="size-5"
				/><span class="rotulo"><em>Con </em><span>garaje</span></span>
			</label>
			{#if hayFiltros}<a href="/catalogo" title="Quitar filtros"><span>Quitar filtros</span></a
				>{/if}
		</div>
	</div>
	<noscript><button>Buscar</button></noscript>
</form>

<style>
	form {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem 1rem;
		font-weight: 600;
		font-size: 0.95rem;
	}
	/* Cada grupo en su propia caja: misma altura y esquinas que el desplegable */
	fieldset {
		display: flex;
		gap: 0.2rem;
		height: 3rem;
		padding: 0.25rem;
		border: 1px solid #0e2a4f1f;
		border-radius: 8px;
		background: #fff;
	}
	.oculto {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}
	label {
		position: relative;
		display: grid;
		place-items: center;
		min-width: 5.5rem;
		padding: 0 1rem;
		border-radius: 5px;
		cursor: pointer;
		transition:
			background-color 0.2s,
			color 0.2s;
	}
	label:hover {
		background: #0e2a4f0f;
	}
	label:has(:checked) {
		background: var(--color-marca);
		color: #fff;
	}
	label:has(:focus-visible),
	select:focus-visible {
		outline: 2px solid var(--color-arena);
		outline-offset: 1px;
		box-shadow: none;
	}
	input {
		position: absolute;
		opacity: 0;
		pointer-events: none;
	}
	select {
		height: 3rem;
		margin-left: auto;
		min-width: 15rem;
		background-color: #fff;
		border: 1px solid #0e2a4f1f;
		border-radius: 8px;
		color: inherit;
		font: inherit;
		cursor: pointer;
	}
	@media (max-width: 60rem) {
		form {
			gap: 0.6rem;
			font-size: 0.875rem;
		}
		fieldset,
		select {
			width: 100%;
		}
		select {
			margin-left: 0;
		}
		label {
			flex: 1 1 auto;
			min-width: 0;
			padding: 0 0.4rem;
		}
	}

	/* Segunda línea: precio, dormitorios y garaje */
	.extras {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem 1rem;
		width: 100%;
	}
	.mas {
		display: none;
	}
	.caja {
		display: flex;
		align-items: center;
		height: 3rem;
		border: 1px solid #0e2a4f1f;
		border-radius: 8px;
		background: #fff;
	}
	.precio {
		gap: 0.5rem;
		padding: 0 0.5rem 0 1rem;
	}
	.precio span,
	.dormitorios > span {
		color: var(--color-texto-suave);
	}
	.precio i {
		font-style: normal;
		color: var(--color-texto-suave);
	}
	.precio input {
		position: static;
		width: 6.5rem;
		height: 2.25rem;
		padding: 0 0.5rem;
		border: 0;
		border-radius: 5px;
		background: #f3f5f8;
		opacity: 1;
		pointer-events: auto;
		appearance: textfield;
		color: inherit;
		font: inherit;
	}
	.precio input::-webkit-inner-spin-button {
		appearance: none;
	}
	.dormitorios > span {
		align-self: center;
		padding: 0 0.75rem;
	}
	.dormitorios label {
		min-width: 3rem;
		padding: 0 0.75rem;
	}
	.garaje {
		min-width: 0;
		padding: 0 1.25rem;
		border-radius: 8px;
	}
	label.garaje:hover {
		background: #f3f5f8;
	}
	label.garaje:has(:checked) {
		border-color: var(--color-marca);
		background: var(--color-marca);
	}
	.extras a {
		display: flex;
		align-items: center;
		height: 3rem;
		margin-left: auto;
		text-decoration: underline;
		text-underline-offset: 0.3em;
		text-decoration-color: var(--color-arena);
	}
	@media (max-width: 60rem) {
		.mas {
			display: flex;
			justify-content: center;
			align-items: center;
			gap: 0.6rem;
			width: 100%;
			height: 3rem;
			border: 1px dashed #0e2a4f45;
			border-radius: 8px;
			font: inherit;
			cursor: pointer;
		}
		.mas span {
			display: grid;
			place-items: center;
			width: 1.4rem;
			height: 1.4rem;
			border-radius: 50%;
			background: var(--color-marca);
			color: #fff;
			font-size: 0.75rem;
		}
		.extras {
			display: none;
			gap: 0.6rem;
		}
		.extras.abierto {
			display: flex;
		}
		.precio,
		.garaje {
			justify-content: center;
			width: 100%;
		}
		.precio input {
			flex: 1;
			width: 0;
		}
		.dormitorios > span {
			padding: 0 0.4rem;
		}
		.dormitorios label {
			min-width: 0;
			padding: 0 0.25rem;
		}
		.extras a {
			margin: 0 auto;
		}
	}

	.fin {
		display: flex;
		align-items: center;
		gap: 1rem;
	}
	.garaje {
		flex: 1;
	}
	/* En pantalla ancha, dos filas y tres columnas que comparten bordes y llenan el ancho */
	@media (min-width: 72rem) {
		form {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr) minmax(0, 1fr);
			gap: 0.75rem;
		}
		.extras {
			display: contents;
		}
		fieldset label {
			flex: 1;
			min-width: 0;
			padding: 0 0.25rem;
		}
		select {
			width: 100%;
			min-width: 0;
			margin: 0;
		}
		.precio input {
			flex: 1;
			width: 0;
		}
		.extras a {
			margin: 0;
			white-space: nowrap;
		}
	}
	@media (max-width: 60rem) {
		.fin {
			flex-direction: column;
			gap: 0;
			width: 100%;
		}
		.garaje {
			flex: none;
		}
	}
	/* Pantalla mediana: dos columnas alineadas, tres filas */
	@media (min-width: 60.01rem) and (max-width: 71.99rem) {
		form {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr);
			gap: 0.75rem;
		}
		.extras {
			display: contents;
		}
		fieldset label {
			flex: 1;
			min-width: 0;
			padding: 0 0.25rem;
		}
		select {
			width: 100%;
			min-width: 0;
			margin: 0;
		}
		.precio input {
			flex: 1;
			width: 0;
		}
		.fin {
			min-width: 0;
		}
		.extras a {
			margin: 0;
		}
	}

	.dormitorios > span :global(svg) {
		display: none;
	}
	.dormitorios b {
		font-weight: inherit;
	}
	/* Pantalla grande: todo en una sola línea */
	@media (min-width: 96rem) {
		form {
			display: flex;
			flex-wrap: nowrap;
			gap: 0.5rem;
			font-size: 0.875rem;
		}
		fieldset {
			flex: 1 1 auto;
			gap: 0.1rem;
		}
		fieldset label {
			flex: 1 1 auto;
			padding: 0 0.6rem;
		}
		select {
			flex: 1 0 10rem;
			width: auto;
		}
		.precio {
			gap: 0.3rem;
			padding: 0 0.35rem 0 0.75rem;
		}
		.precio input {
			flex: none;
			width: 4.75rem;
		}
		.dormitorios > span {
			display: grid;
			padding: 0 0.4rem;
		}
		.dormitorios > span :global(svg) {
			display: block;
		}
		.dormitorios b {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
		}
		.fin {
			gap: 0.5rem;
		}
		.garaje {
			flex: none;
			padding: 0 0.9rem;
			white-space: nowrap;
		}
		/* Quitar filtros se reduce a una cruz */
		.extras a {
			justify-content: center;
			width: 3rem;
			border-radius: 8px;
			text-decoration: none;
		}
		.extras a:hover {
			background: #0e2a4f12;
		}
		.extras a span {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
		}
		.extras a::after {
			content: '✕';
			font-size: 1.1rem;
		}
	}
	/* Los textos cortos no se parten: si no entran, el grupo baja de renglón */
	.garaje,
	.extras a {
		white-space: nowrap;
	}
	.fin {
		min-width: max-content;
	}
	@media (max-width: 60rem) {
		.fin {
			min-width: 0;
		}
	}
	/* En celular, departamento y Más filtros comparten renglón */
	@media (max-width: 60rem) {
		select,
		.mas {
			flex: 1 1 9rem;
			width: auto;
			min-width: 0;
		}
	}
	.garaje {
		justify-content: center;
	}
	/* En ancho medio, Dormitorios se reduce al ícono para que entren las cinco opciones */
	@media (min-width: 60.01rem) and (max-width: 71.99rem) {
		.dormitorios > span {
			display: grid;
			padding: 0 0.5rem;
		}
		.dormitorios > span :global(svg) {
			display: block;
		}
		.dormitorios b {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
		}
	}
	/* Con garaje: una caja como las demás, con interruptor; marcada no se vuelve un bloque */
	label.garaje {
		display: flex;
		align-items: center;
		justify-content: flex-start;
		gap: 0.7rem;
		padding: 0 0.75rem 0 1rem;
		background: #fff;
		color: var(--color-marca);
	}
	label.garaje:has(:checked) {
		border-color: var(--color-marca);
		background: #fff;
		color: var(--color-marca);
	}
	.garaje :global(svg) {
		flex: none;
		color: #a8823f;
	}
	.garaje::after {
		content: '';
		flex: none;
		width: 2.5rem;
		height: 1.45rem;
		margin-left: auto;
		border-radius: 999px;
		background:
			radial-gradient(circle closest-side, #fff 96%, transparent) no-repeat 0.2rem 50% / 1.05rem
				1.05rem,
			#0e2a4f2b;
		transition:
			background-position 0.25s,
			background-color 0.25s;
	}
	.garaje:has(:checked)::after {
		background-position:
			1.25rem 50%,
			0 0;
		background-color: var(--color-marca);
	}
	/* Quitar filtros: un botón suave de la misma altura, con su cruz */
	@media (max-width: 95.99rem) {
		.extras a {
			justify-content: center;
			gap: 0.6rem;
			padding: 0 1.1rem;
			border-radius: 8px;
			background: #0e2a4f0f;
			text-decoration: none;
			transition:
				background-color 0.2s,
				color 0.2s;
		}
		.extras a::before {
			content: '✕';
			font-size: 0.85rem;
		}
		.extras a:hover {
			background: var(--color-marca);
			color: #fff;
		}
	}
	@media (max-width: 60rem) {
		.fin {
			gap: 0.6rem;
		}
		.extras a {
			width: 100%;
			margin: 0;
		}
	}
	/* Los textos de la primera columna arrancan en la misma vertical */
	@media (min-width: 60.01rem) and (max-width: 71.99rem) {
		select {
			padding-left: 1rem;
		}
		.precio {
			padding-left: 1rem;
		}
		.dormitorios > span {
			padding: 0 0.6rem 0 0.75rem;
		}
		.fin {
			gap: 0.75rem;
		}
		.garaje {
			flex: 1;
		}
	}
	/* En una sola línea el interruptor va compacto y sin ícono */
	@media (min-width: 96rem) {
		label.garaje {
			gap: 0.55rem;
			padding: 0 0.55rem 0 0.75rem;
		}
		.garaje :global(svg) {
			display: none;
		}
		.garaje::after {
			width: 2rem;
			height: 1.2rem;
			background-size:
				0.85rem 0.85rem,
				auto;
		}
		.garaje:has(:checked)::after {
			background-position:
				0.98rem 50%,
				0 0;
		}
		.extras a {
			width: 2.5rem;
		}
	}
	@media (min-width: 96rem) {
		form,
		.fin {
			gap: 0.4rem;
		}
		select {
			flex-basis: 9rem;
		}
	}
	.rotulo em {
		font-style: normal;
	}
	/* En una sola línea: ícono, "Garaje" e interruptor, con el mismo aire a ambos lados */
	@media (min-width: 96rem) {
		label.garaje {
			gap: 0.5rem;
			padding-inline: 0.75rem;
		}
		.garaje :global(svg) {
			display: block;
			width: 1.25rem;
			height: 1.25rem;
			color: var(--color-texto-suave);
		}
		.garaje:has(:checked) :global(svg) {
			color: #a8823f;
		}
		.rotulo em {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
		}
		.rotulo > span {
			display: inline-block;
		}
		.rotulo > span::first-letter {
			text-transform: uppercase;
		}
		.garaje::after {
			margin-left: 0.25rem;
		}
	}
	/* El departamento no se parte en dos líneas */
	@media (min-width: 96rem) {
		select {
			flex-basis: 10rem;
			white-space: nowrap;
		}
		fieldset label,
		.dormitorios label {
			padding-inline: 0.45rem;
		}
		.dormitorios label {
			min-width: 2.5rem;
		}
	}
</style>
