<script lang="ts">
	import type { PageProps } from './$types';
	import { etiquetaEstadoCasa, formatearPrecio, tipoYOperacion, ubicacion } from '#lib/formato.ts';
	import type { EstadoCasa } from '#lib/types.ts';

	let { data, form }: PageProps = $props();

	const estadosCasa = Object.entries(etiquetaEstadoCasa) as [EstadoCasa, string][];
	const filtros = [
		{ valor: undefined, texto: 'Todas' },
		{ valor: 'pendiente', texto: 'Pendientes' },
		{ valor: 'aprobada', texto: 'Aprobadas' },
		{ valor: 'rechazada', texto: 'Rechazadas' }
	];
</script>

<svelte:head>
	<title>Funcionarios · Urbant</title>
</svelte:head>

<div class="contenedor space-y-12 py-10">
	<h1 class="font-serif text-4xl text-marca">Funcionarios</h1>

	{#if form && 'mensaje' in form}
		<p role="status" class="font-semibold text-disponible">{form.mensaje}</p>
	{:else if form && 'error' in form}
		<p role="alert" class="font-semibold text-alerta">{form.error}</p>
	{/if}

	<section class="space-y-4">
		<h2 class="font-serif text-2xl text-marca">Solicitudes</h2>
		<nav class="flex flex-wrap gap-4 text-sm font-semibold" aria-label="Filtrar solicitudes">
			{#each filtros as f (f.texto)}
				<a
					href={f.valor ? `/funcionario?estado=${f.valor}` : '/funcionario'}
					aria-current={data.estado === f.valor ? 'page' : undefined}
					class={data.estado === f.valor ? 'text-marca underline' : 'text-texto-suave'}
				>
					{f.texto}
				</a>
			{/each}
		</nav>

		{#each data.solicitudes as s (s.id)}
			<article class="tarjeta space-y-3 p-5">
				<p class="font-semibold">
					{tipoYOperacion(s.tipo, s.operacion)}: {s.direccion}, {ubicacion(
						s.ciudad,
						s.departamento
					)}
				</p>
				<p class="text-sm text-texto-suave">
					{s.clienteNombre} ({s.clienteEmail}) · {formatearPrecio(s.precio, s.operacion)} · {s.estado}
				</p>
				<p class="text-sm">{s.descripcion}</p>
				{#if s.motivoRechazo}
					<p class="text-sm text-alerta">Motivo: {s.motivoRechazo}</p>
				{/if}
				{#if s.estado === 'pendiente'}
					<div class="flex flex-wrap items-end gap-3">
						<form method="POST" action="?/aprobar">
							<input type="hidden" name="id" value={s.id} />
							<button class="boton">Aprobar</button>
						</form>
						<form method="POST" action="?/rechazar" class="flex flex-1 flex-wrap items-end gap-3">
							<input type="hidden" name="id" value={s.id} />
							<label class="flex-1">
								<span class="etiqueta-campo">Motivo del rechazo</span>
								<input name="motivo" required minlength="5" maxlength="500" class="mt-1.5 w-full" />
							</label>
							<button class="boton-secundario">Rechazar</button>
						</form>
					</div>
				{/if}
			</article>
		{:else}
			<p class="text-texto-suave">No hay solicitudes.</p>
		{/each}
	</section>

	<section class="space-y-4">
		<h2 class="font-serif text-2xl text-marca">Inmuebles publicados</h2>
		{#each data.casas as c (c.id)}
			<article class="tarjeta space-y-3 p-5">
				<p class="font-semibold">
					{tipoYOperacion(c.tipo, c.operacion)}: {c.direccion}, {ubicacion(
						c.ciudad,
						c.departamento
					)}
				</p>
				<form method="POST" action="?/editar" class="grid gap-3 sm:grid-cols-2">
					<input type="hidden" name="id" value={c.id} />
					<label>
						<span class="etiqueta-campo">Precio (US$)</span>
						<input
							type="number"
							name="precio"
							min="1"
							step="any"
							required
							value={c.precio}
							class="mt-1.5 w-full"
						/>
					</label>
					<label>
						<span class="etiqueta-campo">Estado</span>
						<select name="estado" class="mt-1.5 w-full">
							{#each estadosCasa as [valor, texto] (valor)}
								<option value={valor} selected={c.estado === valor}>{texto}</option>
							{/each}
						</select>
					</label>
					<label class="sm:col-span-2">
						<span class="etiqueta-campo">Descripción</span>
						<textarea name="descripcion" minlength="20" required rows="2" class="mt-1.5 w-full"
							>{c.descripcion}</textarea
						>
					</label>
					<div class="flex gap-3 sm:col-span-2">
						<button class="boton">Guardar</button>
						<button class="boton-secundario" formaction="?/eliminar" formnovalidate>Eliminar</button
						>
					</div>
				</form>
			</article>
		{:else}
			<p class="text-texto-suave">No hay inmuebles publicados.</p>
		{/each}
	</section>
</div>
