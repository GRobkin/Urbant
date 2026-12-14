<script lang="ts">
	import type { PageProps } from './$types';
	import { etiquetaTipo } from '#lib/formato.ts';
	import { DEPARTAMENTOS } from '#lib/uruguay.ts';

	let { data, form }: PageProps = $props();

	// Si hubo errores se muestra lo que se envió; si no, lo guardado
	let valores = $derived(
		form && 'valores' in form && form.valores
			? form.valores
			: {
					...data.casa,
					tieneGaraje: data.casa.garajeAutos > 0,
					garajeAutos: data.casa.garajeAutos || '',
					caracteristicas: data.casa.caracteristicas.join(', ')
				}
	);
	let errores = $derived(form && 'errores' in form ? Object.values(form.errores ?? {}) : []);
</script>

<svelte:head>
	<title>Editar inmueble · Urbant</title>
</svelte:head>

<div class="pagina">
	<h1>Editar {data.casa.direccion}</h1>

	{#if form && 'guardado' in form}
		<p role="status" class="resultado">Cambios guardados.</p>
	{:else if errores.length}
		<ul role="alert" class="resultado mal">
			{#each errores as e (e)}
				<li>{e}</li>
			{/each}
		</ul>
	{/if}

	<form method="POST" novalidate class="hoja">
		<label class="campo">
			<span>Tipo</span>
			<select name="tipo">
				{#each Object.entries(etiquetaTipo) as [valor, texto] (valor)}
					<option value={valor} selected={valores.tipo === valor}>{texto}</option>
				{/each}
			</select>
		</label>
		<label class="campo">
			<span>Operación</span>
			<select name="operacion">
				<option value="venta" selected={valores.operacion === 'venta'}>Venta</option>
				<option value="alquiler" selected={valores.operacion === 'alquiler'}>Alquiler</option>
			</select>
		</label>
		<label class="campo ancho">
			<span>Dirección</span>
			<input name="direccion" value={valores.direccion} />
		</label>
		<label class="campo">
			<span>Departamento</span>
			<select name="departamento">
				{#each DEPARTAMENTOS as d (d)}
					<option value={d} selected={valores.departamento === d}>{d}</option>
				{/each}
			</select>
		</label>
		<label class="campo">
			<span>Ciudad o localidad</span>
			<input name="ciudad" value={valores.ciudad} />
		</label>
		<label class="campo">
			<span>Precio (US$)</span>
			<input type="number" step="any" name="precio" value={valores.precio} />
		</label>
		<label class="campo">
			<span>Superficie (m²)</span>
			<input type="number" step="any" name="areaM2" value={valores.areaM2} />
		</label>
		<label class="campo">
			<span>Dormitorios</span>
			<input type="number" name="dormitorios" value={valores.dormitorios} />
		</label>
		<label class="campo">
			<span>Baños</span>
			<input type="number" name="banos" value={valores.banos} />
		</label>
		<label class="casilla">
			<input type="checkbox" name="tieneGaraje" checked={valores.tieneGaraje} />
			<span>Tiene garaje</span>
		</label>
		<label class="campo">
			<span>Autos en el garaje</span>
			<input type="number" name="garajeAutos" value={valores.garajeAutos} />
		</label>
		<p class="nota ancho">En un terreno no se guardan dormitorios, baños ni garaje.</p>
		<label class="campo ancho">
			<span>Características (separadas por comas)</span>
			<input name="caracteristicas" value={valores.caracteristicas} />
		</label>
		<label class="campo ancho">
			<span>Descripción</span>
			<textarea name="descripcion" rows="4">{valores.descripcion}</textarea>
		</label>
		<div class="ancho botones">
			<button class="accion principal">Guardar cambios</button>
		</div>
	</form>
</div>

<style>
	.pagina {
		display: grid;
		gap: 1.5rem;
		max-width: 52rem;
		margin: 0 auto;
		padding: 2.25rem var(--margen) 4rem;
	}
	h1 {
		font-family: var(--font-serif);
		font-size: clamp(2rem, 3.6vw, 3rem);
		line-height: 1.1;
		overflow-wrap: anywhere;
	}
	.resultado {
		padding: 0.8rem 1.1rem;
		border-radius: 8px;
		background: #e7f3ee;
		color: var(--color-disponible);
		font-weight: 700;
	}
	.resultado.mal {
		background: #fbeceb;
		color: var(--color-alerta);
	}
	.hoja {
		display: grid;
		gap: 1.5rem 1.25rem;
		padding: clamp(1.25rem, 3vw, 2.25rem);
		border-radius: 12px;
		background: #fff;
		box-shadow: 0 14px 40px rgb(8 20 38 / 0.08);
	}
	.hoja .campo :global(:is(input, select, textarea)) {
		min-height: 3.25rem;
		border-color: transparent;
		border-radius: 8px;
		background-color: #f3f5f8;
	}
	.casilla {
		display: flex;
		align-items: center;
		align-self: end;
		gap: 0.75rem;
		min-height: 3.25rem;
		font-weight: 600;
	}
	.casilla input {
		width: 1.35rem;
		height: 1.35rem;
		border-radius: 4px;
		color: var(--color-marca);
	}
	.nota {
		color: var(--color-texto-suave);
		font-size: 0.9rem;
	}
	.botones {
		display: flex;
		justify-content: flex-end;
		padding-top: 1.5rem;
		border-top: 1px solid #0e2a4f17;
	}
	/* Los campos cortos van de a dos también en celular */
	.hoja {
		grid-template-columns: repeat(2, minmax(0, 1fr));
		align-items: end;
	}
	.ancho {
		grid-column: 1 / -1;
	}
	@media (max-width: 40rem) {
		.hoja {
			gap: 1.1rem 0.75rem;
		}
		.botones .accion {
			flex: 1;
		}
	}
</style>
