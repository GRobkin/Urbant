<!-- Lista corta a un lado; el registro elegido se ve con su foto y sus datos -->
<script lang="ts">
	import { untrack } from 'svelte';
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import Icono from '#lib/components/Icono.svelte';
	import Atributos from '#lib/components/Atributos.svelte';
	import {
		etiquetaEstadoCasa,
		formatearPrecio,
		fotoEnTamano,
		tipoYOperacion
	} from '#lib/formato.ts';
	import type { Casa, EstadoSolicitud, Solicitud } from '#lib/types.ts';
	import Capa from './Capa.svelte';

	type Resultado = { mensaje?: string; error?: string } | null;
	let {
		casas,
		solicitudes,
		filtro,
		form
	}: { casas: Casa[]; solicitudes: Solicitud[]; filtro?: EstadoSolicitud; form: Resultado } =
		$props();
	const FILTROS = [
		[undefined, 'Todas'],
		['pendiente', 'Pendientes'],
		['aprobada', 'Aprobadas'],
		['rechazada', 'Rechazadas']
	] as const;
	// ?seccion=inmuebles abre directamente esa solapa
	let seccion = $state<'solicitudes' | 'inmuebles'>(
		page.url.searchParams.get('seccion') === 'inmuebles' ? 'inmuebles' : 'solicitudes'
	);
	let elegido = $state(0);
	let aviso = $state<Resultado>(untrack(() => form));
	let url = $state('');
	let roto = $state(false);
	let borrar = $state(false);
	let rechazando = $state(false);
	// Al pegar una foto, la solicitud se ve como quedará publicada
	let vista = $derived(url.startsWith('https://') && !roto ? url : '');

	function limpiar() {
		aviso = null;
		url = '';
		roto = false;
		borrar = false;
		rechazando = false;
	}
	let lista = $derived<(Casa | Solicitud)[]>(seccion === 'solicitudes' ? solicitudes : casas);
	let actual = $derived(lista.find((r) => r.id === elegido) ?? lista[0]);
	const estado = (r: Casa | Solicitud) =>
		'foto' in r ? etiquetaEstadoCasa[r.estado] : r.estado[0].toUpperCase() + r.estado.slice(1);

	function cambiar(s: typeof seccion) {
		seccion = s;
		elegido = 0;
		limpiar();
	}
	// Después de cada acción se queda en el mismo registro y se muestra el resultado
	const enviar: Parameters<typeof enhance>[1] = () => {
		return async ({ result, update }) => {
			await update({ reset: false });
			if (result.type === 'success') limpiar();
			if (result.type === 'success' || result.type === 'failure')
				aviso = (result.data ?? null) as Resultado;
		};
	};
</script>

{#snippet eliminar(texto: string, accion: string)}
	{#if borrar}
		<button type="button" class="accion" onclick={() => (borrar = false)}>Cancelar</button>
		<button class="accion lleno" formaction={accion} formnovalidate>Confirmar eliminación</button>
	{:else}
		<button type="button" class="accion peligro" onclick={() => (borrar = true)}>
			<svg viewBox="0 0 24 24" aria-hidden="true"
				><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" /></svg
			>{texto}
		</button>
	{/if}
{/snippet}

<div class="partes">
	<aside>
		<div class="solapas" class:segunda={seccion === 'inmuebles'}>
			{#each [['solicitudes', 'Solicitudes', solicitudes.length], ['inmuebles', 'Inmuebles', casas.length]] as const as [id, texto, cuantos] (id)}
				<button class="solapa" aria-pressed={seccion === id} onclick={() => cambiar(id)}>
					{texto} <small>{cuantos}</small>
				</button>
			{/each}
		</div>
		{#if seccion === 'solicitudes'}
			<nav class="filtros" aria-label="Filtrar solicitudes">
				{#each FILTROS as [v, t] (t)}
					<a
						href={v ? `/funcionario?estado=${v}` : '/funcionario'}
						aria-current={filtro === v ? 'page' : undefined}
						data-sveltekit-noscroll
						onclick={limpiar}>{t}</a
					>
				{/each}
			</nav>
		{/if}
		{#if aviso?.mensaje}
			<p class="resultado" role="status">{aviso.mensaje}</p>
		{:else if aviso?.error}
			<p class="resultado mal" role="alert">{aviso.error}</p>
		{/if}
		<ul>
			{#each lista as r (r.id)}
				<li>
					<button
						class="fila"
						aria-current={actual?.id === r.id}
						onclick={() => {
							elegido = r.id;
							limpiar();
						}}
					>
						{#if 'foto' in r}
							<img src={fotoEnTamano(r.foto, 200)} alt="" />
						{:else}
							<i aria-hidden="true">{r.clienteNombre[0]}</i>
						{/if}
						<strong>{r.direccion}</strong>
						<span>{r.ciudad}</span>
						<!-- Solo se marca lo que pide atención; "disponible" es lo normal -->
						{#if r.estado !== 'disponible'}
							<em data-estado={r.estado} title={estado(r)}>
								<svg viewBox="0 0 24 24" aria-hidden="true">
									<path
										d={r.estado === 'rechazada'
											? 'M7 7l10 10M17 7 7 17'
											: r.estado === 'pendiente'
												? 'M12 6v6l4 2'
												: r.estado === 'reservado'
													? 'M7 4h10v16l-5-4-5 4z'
													: 'M5 12.5l4.5 4.5L19 7'}
									/>
								</svg>
								<b class="sr-only">{estado(r)}</b>
							</em>
						{/if}
					</button>
				</li>
			{:else}
				<li>No hay registros.</li>
			{/each}
		</ul>
	</aside>

	{#if actual}
		{#key `${seccion}-${actual.id}`}
			{#if 'foto' in actual}
				<section>
					<div class="escena">
						<img src={fotoEnTamano(actual.foto, 1400)} alt="Foto de {actual.direccion}" />
						<Capa casa={actual} titulo="h1" grande />
					</div>
					<div class="panel">
						<header>
							<h2>{tipoYOperacion(actual.tipo, actual.operacion)}</h2>
							<a class="todos" href="/funcionario/inmuebles/{actual.id}">Editar todos los datos</a>
						</header>
						<form class="edicion" method="POST" action="?/editar" use:enhance={enviar}>
							<input type="hidden" name="id" value={actual.id} />
							<label class="campo"
								>Precio (US$)<input
									type="number"
									name="precio"
									min="1"
									step="any"
									required
									value={actual.precio}
								/></label
							>
							<label class="campo"
								>Estado<select name="estado" value={actual.estado}>
									{#each Object.entries(etiquetaEstadoCasa) as [v, t] (v)}
										<option value={v}>{t}</option>
									{/each}
								</select></label
							>
							<label class="campo foto"
								>URL de la foto<input
									type="url"
									name="foto"
									maxlength="500"
									required
									value={actual.foto}
								/></label
							>
							<label class="campo descripcion"
								>Descripción<textarea
									name="descripcion"
									rows="2"
									minlength="20"
									required
									value={actual.descripcion}></textarea></label
							>
							<div class="botones">
								{@render eliminar('Eliminar', '?/eliminar')}
								<button class="accion principal">Guardar</button>
							</div>
						</form>
					</div>
				</section>
			{:else}
				<!-- Revisión: a un lado lo que pide el cliente, al otro lo que decide el funcionario -->
				<section class="revision">
					<div class="titular">
						<p class="precio">{formatearPrecio(actual.precio, actual.operacion)}</p>
						<div class="clase">
							<p class="tipo">{tipoYOperacion(actual.tipo, actual.operacion)}</p>
							<h1><Icono nombre="ubicacion" />{actual.direccion}, {actual.departamento}</h1>
						</div>
					</div>
					<div class="hojas">
						<article class="pedido">
							<blockquote>{actual.descripcion}</blockquote>
							<div class="hechos"><Atributos {...actual} /></div>
							<div class="cliente">
								<span aria-hidden="true">{actual.clienteNombre[0]}</span>
								<p>
									<strong>{actual.clienteNombre}</strong>
									<a href="mailto:{actual.clienteEmail}">{actual.clienteEmail}</a>
								</p>
							</div>
						</article>
						<article class="resolver">
							{#if actual.estado === 'pendiente'}
								<div class="muestra">
									{#if vista}
										<img src={vista} alt="Vista previa de la foto" onerror={() => (roto = true)} />
									{:else}
										<svg viewBox="0 0 24 24" aria-hidden="true"
											><path d="M3 5h18v14H3zM3 16l5-5 5 5 3-3 5 5M15.5 9.5h.01" /></svg
										>
										<p>{roto ? 'No se pudo cargar la foto' : 'Sin foto'}</p>
									{/if}
								</div>
								{#if rechazando}
									<form method="POST" action="?/rechazar" use:enhance={enviar}>
										<input type="hidden" name="id" value={actual.id} />
										<label class="campo"
											>Motivo del rechazo<textarea
												name="motivo"
												rows="2"
												minlength="5"
												maxlength="500"
												required></textarea></label
										>
										<div class="botones">
											<button type="button" class="accion" onclick={() => (rechazando = false)}
												>Cancelar</button
											>
											<button class="accion lleno">Confirmar rechazo</button>
										</div>
									</form>
								{:else}
									<form method="POST" action="?/aprobar" use:enhance={enviar}>
										<input type="hidden" name="id" value={actual.id} />
										<label class="campo"
											>URL de la foto (opcional)<input
												type="url"
												name="foto"
												maxlength="500"
												placeholder="https://"
												bind:value={url}
												oninput={() => (roto = false)}
											/></label
										>
										<div class="botones">
											<button
												type="button"
												class="accion peligro"
												onclick={() => (rechazando = true)}>Rechazar</button
											>
											<button class="accion principal">Aprobar y publicar</button>
										</div>
									</form>
								{/if}
							{:else if actual.estado === 'aprobada'}
								<div class="rechazo aprobada">
									<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" /></svg
									>
									<p class="estado">Aprobada y publicada</p>
								</div>
							{:else}
								<div class="rechazo">
									<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17" /></svg
									>
									<p class="estado">Motivo del rechazo</p>
									{#if actual.motivoRechazo}<p class="motivo">{actual.motivoRechazo}</p>{/if}
								</div>
								<form
									class="pie-hoja"
									method="POST"
									action="?/eliminarSolicitud"
									use:enhance={enviar}
								>
									<input type="hidden" name="id" value={actual.id} />
									<div class="botones">
										{@render eliminar('Eliminar solicitud', '?/eliminarSolicitud')}
									</div>
								</form>
							{/if}
						</article>
					</div>
				</section>
			{/if}
		{/key}
	{/if}
</div>

<style>
	.partes {
		display: grid;
	}
	aside {
		padding: 0.5rem var(--margen) 2rem;
	}
	.solapas {
		display: flex;
		gap: 1.5rem;
		margin-bottom: 1.5rem;
	}
	.solapa {
		font-family: var(--font-serif);
		font-size: 1.65rem;
		line-height: 1.3;
		opacity: 0.4;
		cursor: pointer;
		border-bottom: 3px solid transparent;
	}
	.solapa[aria-pressed='true'] {
		opacity: 1;
		border-color: var(--color-arena);
	}
	.fila {
		display: grid;
		grid-template-columns: 1fr auto;
		width: 100%;
		gap: 0.15rem 1rem;
		padding: 0.9rem 0.75rem;
		border-radius: 3px;
		text-align: left;
		cursor: pointer;
	}
	.fila:hover {
		background: #0e2a4f0d;
	}
	.fila[aria-current='true'] {
		background: var(--color-marca);
		color: #fff;
	}
	.fila span,
	.fila em {
		font-size: 0.8rem;
		opacity: 0.75;
	}
	.fila span {
		grid-column: 1;
	}
	.fila em {
		grid-area: 1 / 2 / 3;
		align-self: center;
		font-style: normal;
	}
	section {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		min-width: 0;
	}
	.escena {
		position: relative;
		display: grid;
		min-height: 22rem;
		background: var(--color-marca);
	}
	img {
		position: absolute;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.panel {
		display: grid;
		gap: 1.25rem;
		padding: 1.75rem var(--margen) 2rem;
	}
	header {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.5rem 1.25rem;
	}
	h2 {
		font-family: var(--font-serif);
		font-size: 1.5rem;
		line-height: 1.2;
	}
	.edicion {
		display: grid;
		align-items: end;
		gap: 1.25rem 1rem;
	}
	.edicion {
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1.5rem 1.25rem;
	}
	.edicion .botones {
		justify-content: space-between;
		margin-top: 0.25rem;
	}
	.edicion .botones :global(.principal) {
		min-width: 12rem;
		margin-left: auto;
	}
	.foto,
	.descripcion,
	.edicion .botones {
		grid-column: 1 / -1;
	}
	textarea {
		field-sizing: content;
		min-height: 5.5rem;
		line-height: 1.5;
		resize: vertical;
	}
	.botones {
		display: flex;
		justify-content: flex-end;
		gap: 0.75rem;
	}
	section :global(.accion.peligro) {
		color: var(--color-alerta);
	}
	section :global(.accion.peligro:hover) {
		border-color: var(--color-alerta);
		background: transparent;
	}
	section :global(.accion.lleno),
	section :global(.accion.lleno:hover) {
		border-color: var(--color-alerta);
		background: var(--color-alerta);
		color: #fff;
	}
	/* Móvil: los registros se deslizan de costado y el elegido queda a la vista */
	@media (max-width: 59.99rem) {
		aside {
			min-width: 0;
			padding-bottom: 1.25rem;
		}
		.solapas {
			margin-bottom: 1rem;
		}
		aside ul {
			display: flex;
			gap: 0.75rem;
			overflow-x: auto;
			margin-inline: calc(-1 * var(--margen));
			padding: 0.25rem var(--margen);
			scroll-snap-type: x proximity;
			scroll-padding-inline: var(--margen);
			scrollbar-width: none;
		}
		aside li {
			flex: 0 0 min(15rem, 72%);
			scroll-snap-align: start;
		}
		.fila {
			grid-template-columns: minmax(0, 1fr);
			height: 100%;
			align-content: start;
			padding: 0.9rem 1rem;
			border: 1px solid #0e2a4f1f;
			border-radius: 8px;
			background: #fff;
		}
		.fila strong,
		.fila span {
			overflow: hidden;
			white-space: nowrap;
			text-overflow: ellipsis;
		}
		.fila em {
			grid-area: auto;
			margin-top: 0.4rem;
			font-weight: 700;
		}
		.edicion .foto {
			grid-column: 1 / -1;
		}
		.panel {
			padding-block: 1.75rem 2.5rem;
		}
	}
	@media (max-width: 40rem) {
		header {
			flex-direction: column;
		}
		.botones {
			flex-wrap: wrap-reverse;
		}
		.botones :global(.accion),
		.edicion .botones :global(.principal) {
			flex: 1 1 100%;
		}
	}
	.partes {
		grid-template-columns: minmax(0, 1fr);
	}
	@media (min-width: 60rem) {
		.partes {
			grid-template-columns: 24rem minmax(0, 1fr);
			height: calc(100svh - var(--cabecera));
		}
		aside {
			overflow-y: auto;
		}
		section {
			grid-template-rows: minmax(18rem, 1fr) auto;
			overflow-y: auto;
		}
		.escena {
			min-height: 0;
		}
		.edicion {
			grid-template-columns: 1fr 1fr 2fr;
		}
		.foto {
			grid-column: auto;
		}
		.panel {
			padding-block: 2rem 2.25rem;
		}
	}
	/* Ritmo del formulario: mismo margen que la foto y aire parejo */
	section:not(.revision) {
		--margen: 1.25rem;
	}
	section:not(.revision) .panel {
		gap: 2rem;
		padding-block: 2.5rem 3rem;
	}
	.edicion {
		gap: 1.75rem 1.5rem;
	}
	.edicion :global(.campo) {
		gap: 0.7rem;
	}
	.edicion .botones {
		margin-top: 0.25rem;
		padding-top: 1.75rem;
		border-top: 1px solid #0e2a4f14;
	}

	/* Solicitudes */
	.revision {
		display: flex;
		flex-direction: column;
		gap: 2rem;
		padding: 1rem var(--margen) 3rem;
	}
	.titular {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-items: baseline;
		gap: 0.35rem 1.25rem;
	}
	.titular .precio {
		grid-column: 1 / -1;
		font-family: var(--font-serif);
		font-size: clamp(2.25rem, 3.4vw, 3.25rem);
		line-height: 1.1;
	}
	.titular h1 {
		font-size: 1.25rem;
		font-weight: 600;
	}
	.titular .tipo {
		color: var(--color-texto-suave);
	}
	@media (max-width: 40rem) {
		.titular {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	.hojas {
		display: grid;
		gap: 1.5rem;
	}
	article {
		display: flex;
		flex-direction: column;
		gap: 2rem;
		min-width: 0;
		padding: clamp(1.25rem, 2.5vw, 2.25rem);
		border-radius: 12px;
		background: #fff;
		box-shadow: 0 18px 40px rgb(8 20 38 / 0.07);
	}
	.pedido blockquote {
		font-family: var(--font-serif);
		font-size: clamp(1.4rem, 1.9vw, 1.8rem);
		line-height: 1.35;
	}
	.hechos :global(ul) {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1.25rem;
		font-size: 1rem;
	}
	.hechos :global(li) {
		gap: 0.75rem;
	}
	.hechos :global(svg) {
		width: 1.75rem;
		height: 1.75rem;
		color: #a8823f;
	}
	.cliente {
		display: flex;
		align-items: center;
		gap: 1rem;
		margin-top: auto;
		padding-top: 1.5rem;
		border-top: 1px solid #0e2a4f14;
	}
	.cliente span {
		display: grid;
		flex: none;
		place-items: center;
		width: 3rem;
		height: 3rem;
		border-radius: 50%;
		background: var(--color-marca);
		color: #fff;
		font-family: var(--font-serif);
		font-size: 1.35rem;
	}
	.cliente p {
		display: grid;
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.cliente a {
		color: var(--color-texto-suave);
	}
	.cliente a:hover {
		text-decoration: underline;
	}
	.resolver {
		gap: 1.5rem;
	}
	.muestra {
		position: relative;
		display: grid;
		flex: 1;
		place-content: center;
		justify-items: center;
		gap: 0.75rem;
		min-height: 12rem;
		overflow: hidden;
		border-radius: 8px;
		background: var(--color-fondo);
		color: var(--color-texto-suave);
		font-size: 0.9rem;
		font-weight: 600;
	}
	.muestra svg {
		width: 3rem;
		fill: none;
		stroke: #a8823f;
		stroke-width: 1.1;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.resolver form {
		display: grid;
		gap: 1.5rem;
	}
	.resolver .botones {
		justify-content: space-between;
	}
	.rechazo {
		display: grid;
		flex: 1;
		align-content: center;
		justify-items: center;
		gap: 1rem;
		padding-block: 1rem;
		text-align: center;
	}
	.rechazo svg {
		width: 3.5rem;
		padding: 0.9rem;
		border-radius: 50%;
		background: #b4232c0f;
		fill: none;
		stroke: var(--color-alerta);
		stroke-width: 2;
		stroke-linecap: round;
	}
	.estado {
		color: var(--color-texto-suave);
		font-size: 0.9rem;
		font-weight: 600;
	}
	.pie-hoja {
		padding-top: 1.5rem;
		border-top: 1px solid #0e2a4f14;
	}
	.resolver .pie-hoja .botones {
		justify-content: flex-end;
	}
	.motivo {
		max-width: 20ch;
		font-family: var(--font-serif);
		font-size: 1.75rem;
		line-height: 1.35;
		text-wrap: balance;
	}
	@media (min-width: 70rem) {
		.hojas {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			align-items: stretch;
			min-height: 28rem;
		}
	}
	@media (min-width: 60rem) {
		section.revision {
			overflow-y: auto;
		}
	}
	/* Estado a la derecha, con un punto de su color */
	section:not(.revision) header {
		justify-content: space-between;
		align-items: center;
	}
	section :global(.accion.peligro) {
		border-color: transparent;
		background: #b4232c0f;
	}
	section :global(.accion.peligro:hover) {
		border-color: transparent;
		background: #b4232c1f;
	}
	section :global(.accion.peligro:hover svg) {
		translate: none;
	}
	/* Lista liviana: miniatura, dirección y ciudad */
	@media (min-width: 60rem) {
		aside ul {
			display: grid;
			gap: 0.5rem;
			align-content: start;
		}
	}
	aside .fila {
		grid-template-columns: 3.25rem minmax(0, 1fr) 0.6rem;
		align-content: center;
		gap: 0.2rem 1rem;
		padding: 0.75rem;
		border-radius: 10px;
	}
	aside .fila > :is(img, i) {
		position: static;
		grid-area: 1 / 1 / 3;
		width: 3.25rem;
		height: 3.25rem;
		border-radius: 50%;
		object-fit: cover;
	}
	aside .fila i {
		display: grid;
		place-items: center;
		background: #0e2a4f14;
		font-family: var(--font-serif);
		font-size: 1.35rem;
		font-style: normal;
	}
	aside .fila[aria-current='true'] i {
		background: #ffffff1f;
	}
	aside .fila > :is(strong, span) {
		grid-column: 2;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
	}
	aside .fila strong {
		align-self: end;
		font-weight: 600;
	}
	aside .fila span {
		align-self: start;
		opacity: 0.65;
	}
	aside .fila em {
		/* contiene al texto oculto para que no ensanche la página */
		position: relative;
		overflow: hidden;
		grid-area: 1 / 3 / 3;
		align-self: center;
		width: 0.6rem;
		height: 0.6rem;
		margin: 0;
		border-radius: 50%;
		background: #c9a45c;
		opacity: 1;
	}
	aside .fila em[data-estado='rechazada'],
	aside .fila em[data-estado='vendido'] {
		background: var(--color-alerta);
	}
	@media (min-width: 60rem) {
		aside {
			padding-inline: 1rem;
		}
		aside .solapas {
			padding-inline: 0.75rem;
		}
	}
	@media (max-width: 59.99rem) {
		aside li {
			flex-basis: min(15rem, 72%);
		}
		header {
			align-items: flex-start;
		}
		section:not(.revision) header {
			align-items: flex-start;
		}
	}
	/* El botón de la rechazada ocupa el pie, centrado bajo el motivo */
	.resolver .pie-hoja {
		padding-top: 0;
		border-top: 0;
	}
	.resolver .pie-hoja .botones {
		flex-wrap: nowrap;
		justify-content: stretch;
	}
	.pie-hoja .botones :global(.accion) {
		flex: 1;
		min-height: 3.25rem;
	}
	/* Eliminar: en reposo, el mismo rosa de la insignia;, rojo profundo al pasar el cursor */
	section .botones :global(.accion.peligro) {
		border-color: transparent;
		background: #b4232c0f;
		color: var(--color-alerta);
	}
	section .botones :global(.accion.peligro:hover) {
		border-color: #861820;
		background: #861820;
		color: #fff;
	}
	/* El estado es una insignia con ícono sobre la foto, no un punto suelto */
	aside .fila {
		grid-template-columns: 3.25rem minmax(0, 1fr);
	}
	aside .fila em {
		display: grid;
		grid-area: 1 / 1 / 3;
		place-self: end;
		place-items: center;
		width: 1.5rem;
		height: 1.5rem;
		margin: 0 -0.35rem -0.2rem 0;
		border: 2px solid var(--color-fondo);
		z-index: 1;
	}
	aside .fila[aria-current='true'] em {
		border-color: var(--color-marca);
	}
	aside .fila em svg {
		width: 0.8rem;
		height: 0.8rem;
		fill: none;
		stroke: #fff;
		stroke-width: 3;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	aside .fila em[data-estado='pendiente'],
	aside .fila em[data-estado='reservado'] {
		background: #9a7428;
	}
	@media (max-width: 59.99rem) {
		aside .fila em {
			border-color: #fff;
		}
		aside .fila[aria-current='true'] em {
			border-color: var(--color-marca);
		}
	}
	/* Misma firma que en la ficha: tipo en serif, filete dorado y ubicación con su pin */
	.revision .titular {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 0.9rem;
	}
	.clase {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.6rem 1.25rem;
	}
	.revision .clase .tipo {
		font-family: var(--font-serif);
		font-size: 1.35rem;
		line-height: 1;
		color: var(--color-marca);
	}
	.revision .clase h1 {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		font-family: var(--font-sans);
		font-size: 1.05rem;
		font-weight: 500;
		color: var(--color-texto-suave);
	}
	.clase :global(svg) {
		flex: none;
		color: #a8823f;
	}
	@media (min-width: 40rem) {
		.revision .clase h1 {
			padding-left: 1.25rem;
			border-left: 1px solid #a8823f;
		}
	}
	/* Inicial como el sello de la marca; la insignia, nítida y con sombra */
	aside .fila {
		grid-template-columns: 3.5rem minmax(0, 1fr);
	}
	aside .fila > :is(img, i) {
		width: 3.5rem;
		height: 3.5rem;
	}
	aside .fila i,
	aside .fila[aria-current='true'] i {
		background: linear-gradient(135deg, #1b3a66, #0a1a33);
		box-shadow: inset 0 0 0 1px #c9a45c80;
		color: #f7f5f0;
		font-size: 1.5rem;
		line-height: 1;
	}
	aside .fila em,
	aside .fila[aria-current='true'] em,
	aside .fila em[data-estado] {
		width: 1.4rem;
		height: 1.4rem;
		margin: 0 -0.2rem -0.15rem 0;
		border: 0;
		background: #fff;
		box-shadow: 0 2px 8px rgb(8 20 38 / 0.28);
	}
	aside .fila em svg {
		width: 0.85rem;
		height: 0.85rem;
		stroke: var(--color-alerta);
		stroke-width: 2.5;
		shape-rendering: geometricPrecision;
	}
	aside .fila em:is([data-estado='pendiente'], [data-estado='reservado']) svg {
		stroke: #8a6720;
	}
	/* En la fila elegida la inicial se invierte para que se lea sobre el azul */
	aside .fila[aria-current='true'] i {
		background: #f7f5f0;
		box-shadow: none;
		color: var(--color-marca);
	}
	/* El circulito de estado, más grande y con el tono de su estado */
	aside .fila em,
	aside .fila[aria-current='true'] em,
	aside .fila em[data-estado] {
		width: 1.6rem;
		height: 1.6rem;
		margin: 0 -0.35rem -0.25rem 0;
		border: 2px solid #fff;
		background: #fbeceb;
	}
	aside .fila em:is([data-estado='pendiente'], [data-estado='reservado']) {
		background: #f7eed9;
	}
	aside .fila em svg {
		width: 0.95rem;
		height: 0.95rem;
		stroke-width: 3;
	}
	/* Dos mitades sobre una misma línea; el filete dorado se desliza a la elegida */
	aside .solapas {
		position: relative;
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0;
		padding: 0;
		border-bottom: 1px solid #0e2a4f1f;
	}
	.solapas::after {
		content: '';
		position: absolute;
		bottom: -1px;
		left: 0;
		width: 50%;
		height: 3px;
		border-radius: 3px 3px 0 0;
		background: var(--color-arena);
		transition: translate 0.35s cubic-bezier(0.2, 0.7, 0.2, 1);
	}
	.solapas.segunda::after {
		translate: 100% 0;
	}
	aside .solapa {
		display: flex;
		justify-content: center;
		align-items: center;
		gap: 0.55rem;
		min-height: 3.5rem;
		border: 0;
		font-size: 1.4rem;
		opacity: 1;
		color: var(--color-texto-suave);
		transition: color 0.2s;
	}
	aside .solapa:hover,
	aside .solapa[aria-pressed='true'] {
		color: var(--color-marca);
	}
	.solapa small {
		display: grid;
		place-items: center;
		min-width: 1.6rem;
		height: 1.6rem;
		border-radius: 50%;
		background: #0e2a4f12;
		font-family: var(--font-sans);
		font-size: 0.75rem;
		font-weight: 700;
		transition:
			background-color 0.2s,
			color 0.2s;
	}
	.solapa[aria-pressed='true'] small {
		background: var(--color-marca);
		color: #fff;
	}
	/* aire entre la cabecera y las solapas */
	.partes > aside {
		padding-top: 1rem;
	}
	/* Aire bajo la cabecera, igual en la lista y en el detalle para que sigan alineados */
	.partes > aside {
		padding-top: 1.75rem;
	}
	section.revision {
		padding-top: 1.75rem;
	}
	@media (min-width: 60rem) {
		.partes > aside,
		section.revision {
			padding-top: 2.25rem;
		}
	}

	.filtros {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
		margin-bottom: 1rem;
	}
	.filtros a {
		display: flex;
		align-items: center;
		min-height: 2.25rem;
		padding: 0 0.8rem;
		border-radius: 999px;
		font-size: 0.8rem;
		font-weight: 700;
	}
	.filtros a:hover {
		background: #0e2a4f0f;
	}
	.filtros a[aria-current] {
		background: var(--color-marca);
		color: #fff;
	}
	.resultado {
		margin-bottom: 1rem;
		padding: 0.7rem 1rem;
		border-radius: 8px;
		background: #e7f3ee;
		color: var(--color-disponible);
		font-size: 0.9rem;
		font-weight: 700;
	}
	.resultado.mal {
		background: #fbeceb;
		color: var(--color-alerta);
	}
	.todos {
		margin-left: auto;
		font-weight: 700;
		font-size: 0.9rem;
		text-decoration: underline;
		text-decoration-color: var(--color-arena);
		text-underline-offset: 0.35em;
	}
	section .rechazo.aprobada svg {
		stroke: var(--color-disponible);
		background: #e7f3ee;
	}
	.filtros {
		flex-wrap: nowrap;
		gap: 0.15rem;
		overflow-x: auto;
	}
	.filtros a {
		flex: 1 0 auto;
		justify-content: center;
		padding: 0 0.55rem;
	}
	aside .fila em[data-estado='aprobada'] {
		background: #e7f3ee;
		color: var(--color-disponible);
	}
	aside .fila em[data-estado='aprobada'] svg {
		stroke: var(--color-disponible);
	}
</style>
