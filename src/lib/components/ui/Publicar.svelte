<!-- Alta de solicitud en tres pasos: la foto y la ficha se arman mientras se completa. Sin JavaScript se ven todos los campos -->
<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { enhance } from '$app/forms';
	import { formatearPrecio, fotoEnTamano } from '#lib/formato.ts';
	import Icono from '#lib/components/Icono.svelte';
	import { DEPARTAMENTOS } from '#lib/uruguay.ts';
	import type { ErroresPropiedad, ValoresPropiedad } from '#lib/server/validacion.ts';
	import type { Casa, TipoInmueble, TipoOperacion } from '#lib/types.ts';
	import Datos from './Datos.svelte';

	type Valores = ValoresPropiedad & { clienteNombre: string; clienteEmail: string };
	type Errores = ErroresPropiedad & { clienteNombre?: string; clienteEmail?: string };
	let {
		casas,
		form
	}: {
		casas: Casa[];
		form: { exito?: boolean; solicitudId?: number; valores?: Valores; errores?: Errores } | null;
	} = $props();

	const PASOS = ['Inmueble', 'Detalles', 'Contacto'];
	const CAMPOS_POR_PASO = [
		['tipo', 'operacion', 'departamento', 'ciudad', 'direccion'],
		['precio', 'areaM2', 'dormitorios', 'banos', 'garajeAutos', 'caracteristicas', 'descripcion'],
		['clienteNombre', 'clienteEmail']
	];
	const primerPasoCon = (e: Errores | undefined) =>
		Math.max(
			0,
			CAMPOS_POR_PASO.findIndex((campos) => campos.some((c) => e && c in e))
		);
	const numero = (t: string | undefined) => (t ? Number(t) : null);

	// Si el servidor devolvió el formulario (sin JavaScript), se recupera lo escrito
	const previo = untrack(() => form?.valores);
	let tipo = $state((previo?.tipo || 'casa') as TipoInmueble);
	let operacion = $state((previo?.operacion || 'venta') as TipoOperacion);
	let departamento = $state(previo?.departamento || 'Montevideo');
	let ciudad = $state(previo?.ciudad ?? '');
	let direccion = $state(previo?.direccion ?? '');
	let precio = $state(numero(previo?.precio));
	let areaM2 = $state(numero(previo?.areaM2));
	let dormitorios = $state(numero(previo?.dormitorios));
	let banos = $state(numero(previo?.banos));
	let garajeAutos = $state(numero(previo?.garajeAutos));
	let caracteristicas = $state(previo?.caracteristicas ?? '');
	let descripcion = $state(previo?.descripcion ?? '');
	let clienteNombre = $state(previo?.clienteNombre ?? '');
	let clienteEmail = $state(previo?.clienteEmail ?? '');

	let paso = $state(untrack(() => primerPasoCon(form?.errores)));
	let conPasos = $state(false);
	let enviando = $state(false);
	onMount(() => {
		conPasos = true;
	});
	let errores = $derived(form?.errores);
	let cantidad = $derived(errores ? Object.keys(errores).length : 0);
	let muestra = $derived(casas.find((c) => c.tipo === tipo) ?? casas[0]);

	function otra() {
		tipo = 'casa';
		operacion = 'venta';
		departamento = 'Montevideo';
		ciudad = direccion = caracteristicas = descripcion = clienteNombre = clienteEmail = '';
		precio = areaM2 = dormitorios = banos = garajeAutos = null;
		paso = 0;
		form = null;
	}
</script>

{#snippet error(campo: keyof Errores)}
	{#if errores?.[campo]}<span class="error">{errores[campo]}</span>{/if}
{/snippet}

{#snippet contador(
	nombre: 'dormitorios' | 'banos' | 'garajeAutos',
	texto: string,
	icono: 'cama' | 'bano' | 'auto',
	valor: number | null,
	poner: (n: number | null) => void,
	min: number
)}
	<div class="contador tercio">
		<Icono nombre={icono} class="size-7" />
		<label for={icono}>{texto}</label>
		<div>
			<button
				type="button"
				aria-label="Restar: {texto}"
				disabled={(valor ?? min) <= min}
				onclick={() => poner((valor ?? min) - 1)}>−</button
			>
			<input
				id={icono}
				name={nombre}
				type="number"
				{min}
				placeholder="0"
				bind:value={() => valor, (v) => poner(v)}
			/>
			<button
				type="button"
				aria-label="Sumar: {texto}"
				onclick={() => poner(valor === null ? Math.max(min, 1) : valor + 1)}>+</button
			>
		</div>
		{@render error(nombre)}
	</div>
{/snippet}

<div class="partes">
	<section class="vista">
		<div class="foto">
			{#if muestra}<img src={fotoEnTamano(muestra.foto, 1200)} alt="Foto de muestra" />{/if}
			<div class="capa">
				<div aria-live="polite">
					<p class="valor" class:vacio={!precio}>
						{precio ? formatearPrecio(precio, operacion) : 'Tu precio'}
					</p>
					<p class="lugar">
						<span class:vacio={!direccion}>{direccion || 'Tu dirección'}</span>, {departamento}
					</p>
				</div>
				{#if areaM2 && (tipo === 'terreno' || banos)}
					<Datos
						casa={{
							tipo,
							areaM2: areaM2 ?? 0,
							dormitorios: dormitorios ?? 0,
							banos: banos ?? 0,
							garajeAutos: garajeAutos ?? 0
						}}
					/>
				{/if}
			</div>
		</div>
	</section>

	<div class="lado">
		{#if form?.exito}
			<div class="exito" role="status">
				<h1>Solicitud n.º {form.solicitudId}</h1>
				<p>Está pendiente de revisión. Nuestro equipo la revisará antes de publicarla.</p>
				<a class="accion principal" href="/solicitudes/nueva" data-sveltekit-reload onclick={otra}
					>Enviar otra</a
				>
			</div>
		{:else}
			<form
				method="POST"
				novalidate
				use:enhance={() => {
					enviando = true;
					return async ({ result, update }) => {
						await update({ reset: false });
						enviando = false;
						if (result.type === 'failure')
							paso = primerPasoCon(result.data?.errores as Errores | undefined);
					};
				}}
			>
				<h1>Publicar inmueble</h1>
				<div class="hoja">
					{#if conPasos}
						<nav aria-label="Pasos">
							{#each PASOS as nombre, n (nombre)}
								<button
									type="button"
									aria-current={paso === n ? 'step' : undefined}
									class:hecho={n < paso}
									class:mal={CAMPOS_POR_PASO[n].some((c) => errores && c in errores)}
									onclick={() => (paso = n)}
									><i aria-hidden="true">{n < paso ? '✓' : n + 1}</i>{nombre}</button
								>
							{/each}
						</nav>
					{/if}
					{#if cantidad}
						<p class="aviso" role="alert">
							{cantidad === 1 ? 'Hay un campo' : `Hay ${cantidad} campos`} por corregir.
						</p>
					{/if}

					<div class="campos" hidden={conPasos && paso !== 0}>
						<fieldset class="ancho">
							<legend>Tipo</legend>
							{#each [['casa', 'Casa'], ['apartamento', 'Apartamento'], ['terreno', 'Terreno']] as [v, t] (v)}
								<label><input type="radio" name="tipo" bind:group={tipo} value={v} />{t}</label>
							{/each}
							{@render error('tipo')}
						</fieldset>
						<fieldset class="ancho">
							<legend>Operación</legend>
							{#each [['venta', 'Venta'], ['alquiler', 'Alquiler']] as [v, t] (v)}
								<label
									><input
										type="radio"
										name="operacion"
										bind:group={operacion}
										value={v}
									/>{t}</label
								>
							{/each}
							{@render error('operacion')}
						</fieldset>
						<label class="campo mitad"
							>Departamento<select name="departamento" bind:value={departamento}>
								{#each DEPARTAMENTOS as d (d)}<option value={d}>{d}</option>{/each}
							</select>{@render error('departamento')}</label
						>
						<label class="campo mitad"
							>Ciudad o localidad<input name="ciudad" bind:value={ciudad} />{@render error(
								'ciudad'
							)}</label
						>
						<label class="campo ancho"
							>Dirección<input name="direccion" bind:value={direccion} />{@render error(
								'direccion'
							)}</label
						>
					</div>

					<div class="campos" hidden={conPasos && paso !== 1}>
						<label class="campo mitad"
							>{operacion === 'alquiler' ? 'Precio por mes' : 'Precio'}<span class="unidad antes"
								><b>US$</b><input
									type="number"
									name="precio"
									step="any"
									bind:value={precio}
								/></span
							>{@render error('precio')}</label
						>
						<label class="campo mitad"
							>Superficie<span class="unidad"
								><input type="number" name="areaM2" step="any" bind:value={areaM2} /><b>m²</b></span
							>{@render error('areaM2')}</label
						>
						{#if tipo !== 'terreno'}
							{@render contador(
								'dormitorios',
								'Dormitorios',
								'cama',
								dormitorios,
								(v) => (dormitorios = v),
								0
							)}
							{@render contador('banos', 'Baños', 'bano', banos, (v) => (banos = v), 1)}
							{@render contador(
								'garajeAutos',
								'Garaje',
								'auto',
								garajeAutos,
								(v) => (garajeAutos = v),
								0
							)}
							{#if garajeAutos}<input type="hidden" name="tieneGaraje" value="on" />{/if}
						{/if}
						<label class="campo ancho"
							>Características, separadas por comas<input
								name="caracteristicas"
								placeholder="Jardín, Parrillero"
								bind:value={caracteristicas}
							/></label
						>
						<label class="campo ancho"
							>Descripción<textarea name="descripcion" rows="3" bind:value={descripcion}
							></textarea>{@render error('descripcion')}</label
						>
					</div>

					<div class="campos" hidden={conPasos && paso !== 2}>
						<label class="campo ancho"
							>Tu nombre<input
								name="clienteNombre"
								autocomplete="name"
								bind:value={clienteNombre}
							/>{@render error('clienteNombre')}</label
						>
						<label class="campo ancho"
							>Tu email<input
								type="email"
								name="clienteEmail"
								autocomplete="email"
								bind:value={clienteEmail}
							/>{@render error('clienteEmail')}</label
						>
					</div>

					<div class="botones">
						{#if conPasos && paso > 0}
							<button type="button" class="accion atras" onclick={() => paso--}>
								<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>Atrás
							</button>
						{/if}
						{#if conPasos && paso < 2}
							<button type="button" class="accion principal" onclick={() => paso++}
								>Continuar</button
							>
						{:else}
							<button class="accion principal" disabled={enviando}
								>{enviando ? 'Enviando…' : 'Enviar solicitud'}</button
							>
						{/if}
					</div>
				</div>
			</form>
		{/if}
	</div>
</div>

<style>
	.capa {
		position: absolute;
		inset: auto 0 0;
		display: grid;
		gap: 1.5rem;
		padding: 8rem var(--margen) 1.75rem;
		background: linear-gradient(transparent, rgb(8 20 38 / 0.7) 45%, rgb(8 20 38 / 0.9));
		color: #fff;
		pointer-events: none;
	}
	.capa :global(.datos) {
		position: static;
		padding: 0;
		background: none;
	}
	.capa :global(.datos ul) {
		justify-content: flex-start;
		gap: 1rem 2.5rem;
	}
	.valor {
		font-family: var(--font-serif);
		font-size: clamp(2rem, 3.2vw, 2.75rem);
		line-height: 1.1;
	}
	.lugar {
		font-family: var(--font-sans);
		font-size: 1rem;
		overflow-wrap: anywhere;
	}
	.vacio {
		opacity: 0.65;
	}
	.partes {
		display: grid;
	}
	.foto {
		position: relative;
		height: 26rem;
	}
	img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.lado {
		display: grid;
		place-items: start center;
		padding: 0.75rem var(--margen) 3rem;
	}
	form {
		display: grid;
		gap: 2rem;
		width: 100%;
		max-width: 34rem;
	}
	h1 {
		font-family: var(--font-serif);
		font-size: clamp(2.2rem, 3.6vw, 3.25rem);
		line-height: 1;
	}
	nav {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 0.5rem;
	}
	nav button {
		padding-top: 0.75rem;
		border-top: 2px solid var(--color-borde);
		text-align: left;
		font-weight: 600;
		font-size: 0.9rem;
		cursor: pointer;
	}
	nav button[aria-current] {
		border-color: var(--color-marca);
	}
	.campos {
		display: grid;
		grid-template-columns: repeat(6, minmax(0, 1fr));
		align-content: start;
		gap: 1.25rem 1rem;
	}
	.campos[hidden] {
		display: none;
	}
	.ancho {
		grid-column: 1 / -1;
	}
	.mitad {
		grid-column: span 3;
	}
	.tercio {
		grid-column: span 2;
	}
	fieldset {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}
	legend {
		margin-bottom: 0.5rem;
		font-size: 0.8rem;
		font-weight: 600;
	}
	fieldset label {
		position: relative;
		padding: 0.6rem 1.1rem;
		border: 1px solid #0e2a4f40;
		border-radius: 3px;
		font-weight: 600;
		font-size: 0.95rem;
		cursor: pointer;
	}
	fieldset label:has(:checked) {
		background: var(--color-marca);
		border-color: var(--color-marca);
		color: #fff;
	}
	fieldset label:has(:focus-visible) {
		outline: 2px solid var(--color-arena);
		outline-offset: 2px;
	}
	fieldset input {
		position: absolute;
		opacity: 0;
		pointer-events: none;
	}
	.botones {
		display: flex;
		justify-content: flex-end;
		align-items: center;
		gap: 1.5rem;
	}
	.atras {
		margin-right: auto;
	}
	@media (min-width: 60rem) {
		.lado {
			padding-block: clamp(2rem, 9svh, 6rem) 2.5rem;
		}
		.partes {
			grid-template-columns: 1.1fr 1fr;
		}
		.vista {
			position: sticky;
			top: var(--cabecera);
			align-self: start;
			height: calc(100svh - var(--cabecera));
		}
		.foto {
			height: 100%;
		}
		img {
			position: absolute;
		}
	}
	/* Todo el formulario sobre una sola hoja, con los pasos unidos por una línea */
	.hoja {
		display: grid;
		gap: 2rem;
		padding: 1.75rem clamp(1.1rem, 3vw, 2rem) 1.5rem;
		border-radius: 12px;
		background: #fff;
		box-shadow: 0 14px 40px rgb(8 20 38 / 0.08);
	}
	.hoja nav {
		gap: 0;
	}
	.hoja nav button {
		position: relative;
		display: grid;
		justify-items: center;
		gap: 0.5rem;
		padding: 0;
		border: 0;
		text-align: center;
		color: var(--color-texto-suave);
	}
	.hoja nav button[aria-current] {
		color: var(--color-marca);
		font-weight: 700;
	}
	nav button + button::before {
		content: '';
		position: absolute;
		top: 1.1rem;
		right: calc(50% + 1.75rem);
		width: calc(100% - 3.5rem);
		height: 2px;
		background: #0e2a4f1a;
	}
	nav button:is([aria-current], .hecho)::before {
		background: #c9a45c;
	}
	nav i {
		display: grid;
		place-items: center;
		width: 2.25rem;
		height: 2.25rem;
		border-radius: 50%;
		background: #0e2a4f0f;
		font-style: normal;
		font-size: 0.9rem;
		font-weight: 700;
		transition:
			background-color 0.25s,
			color 0.25s;
	}
	nav [aria-current] i {
		background: var(--color-marca);
		color: #fff;
		box-shadow: 0 0 0 4px #0e2a4f1a;
	}
	nav .hecho i {
		background: #f7eed9;
		color: #8a6720;
	}
	.hoja .campo :is(input, select, textarea) {
		min-height: 3.25rem;
		border-color: transparent;
		border-radius: 8px;
		background-color: #f3f5f8;
	}
	.unidad {
		display: flex;
		align-items: center;
		border-radius: 8px;
		background: #f3f5f8;
	}
	.unidad:focus-within {
		outline: 2px solid var(--color-marca);
		outline-offset: -1px;
	}
	.hoja .unidad input {
		flex: 1;
		min-width: 0;
		background: transparent;
		outline: none;
		font-family: var(--font-serif);
		font-size: 1.35rem;
		font-weight: 400;
	}
	.unidad b {
		padding-inline: 0 1rem;
		color: #8a6720;
		font-size: 0.9rem;
	}
	.unidad.antes b {
		padding-inline: 1rem 0;
	}
	.contador {
		display: grid;
		justify-items: center;
		gap: 0.4rem;
		min-width: 0;
		padding: 1rem 0.5rem 0.75rem;
		border: 1px solid #0e2a4f17;
		border-radius: 10px;
		font-size: 0.85rem;
		font-weight: 600;
	}
	.contador > :global(svg) {
		color: #a8823f;
	}
	.contador > div {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 100%;
	}
	.contador input {
		width: 2.5rem;
		min-width: 0;
		padding: 0;
		border: 0;
		background: transparent;
		appearance: textfield;
		text-align: center;
		font-family: var(--font-serif);
		font-size: 1.75rem;
	}
	.contador input::-webkit-inner-spin-button {
		appearance: none;
	}
	.contador button {
		flex: none;
		width: 2.25rem;
		height: 2.25rem;
		border-radius: 50%;
		background: #0e2a4f0f;
		font-size: 1.2rem;
		line-height: 1;
		cursor: pointer;
		transition:
			background-color 0.2s,
			color 0.2s;
	}
	.contador button:hover:enabled {
		background: var(--color-marca);
		color: #fff;
	}
	.contador button:disabled {
		opacity: 0.35;
		cursor: default;
	}
	.hoja .botones {
		padding-top: 1.5rem;
		border-top: 1px solid #0e2a4f17;
	}
	.hoja .botones .accion {
		min-width: 9rem;
	}
	.hoja .botones .atras {
		min-width: 0;
		border-color: transparent;
		background: #0e2a4f0d;
	}
	.campos {
		container-type: inline-size;
	}
	@container (max-width: 28rem) {
		.contador {
			grid-column: 1 / -1;
			grid-template-columns: auto 1fr 8rem;
			align-items: center;
			justify-items: start;
			gap: 0.75rem;
			padding: 0.6rem 0.75rem;
		}
	}
	.contador > :global(svg) {
		width: 2rem;
		height: 2rem;
	}
	@media (min-width: 60rem) {
		.lado {
			padding-block: clamp(1.5rem, 4svh, 4rem) 2rem;
		}
		form {
			gap: 1.25rem;
		}
		.hoja {
			gap: 1.5rem;
		}
	}

	.error {
		color: var(--color-alerta);
		font-size: 0.8rem;
		font-weight: 600;
	}
	fieldset .error,
	.contador .error {
		width: 100%;
	}
	.contador .error {
		grid-column: 1 / -1;
		text-align: center;
	}
	.aviso {
		padding: 0.75rem 1rem;
		border-radius: 8px;
		background: #fbeceb;
		color: var(--color-alerta);
		font-weight: 600;
		text-align: center;
	}
	.hoja nav .mal i {
		box-shadow: 0 0 0 2px var(--color-alerta);
	}
	.exito {
		display: grid;
		justify-items: center;
		align-self: center;
		gap: 1.25rem;
		max-width: 30rem;
		padding: 3rem 2rem;
		border-radius: 12px;
		background: #fff;
		box-shadow: 0 14px 40px rgb(8 20 38 / 0.08);
		text-align: center;
	}
	.exito a {
		justify-self: center;
	}
	/* El campo con unidad dibuja un solo borde de foco: el de la caja */
	.hoja .campo .unidad input:focus {
		border: 0;
		outline: none;
		box-shadow: none;
	}
	/* En celular la foto es un anticipo corto: el formulario queda a la vista */
	@media (max-width: 30rem) {
		fieldset label {
			flex: 1;
			padding-inline: 0.5rem;
			text-align: center;
		}
		.foto {
			height: 15rem;
		}
		.capa {
			padding: 5rem var(--margen) 1.25rem;
		}
	}
</style>
