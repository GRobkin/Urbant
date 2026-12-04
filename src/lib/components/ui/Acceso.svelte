<script lang="ts">
	import { enhance } from '$app/forms';
	import { fotoEnTamano } from '#lib/formato.ts';
	import Capa from './Capa.svelte';
	import type { Casa } from '#lib/types.ts';

	type Errores = { nombre?: string; email?: string; password?: string; confirmacion?: string };
	let {
		nuevo,
		casas,
		form
	}: {
		nuevo: boolean;
		casas: Casa[];
		form: { nombre?: string; email?: string; pendiente?: boolean; errores?: Errores } | null;
	} = $props();
	let casa = $derived(casas[nuevo ? 2 : 1] ?? casas[0]);
	let errores = $derived(form?.errores);
	let ver = $state(false);
</script>

{#snippet error(mensaje: string | undefined)}
	{#if mensaje}<span class="error">{mensaje}</span>{/if}
{/snippet}

<div class="partes">
	<div class="foto">
		{#if casa}
			<img src={fotoEnTamano(casa.foto, 1400)} alt="Foto de {casa.direccion}" />
			<div class="firma"><Capa {casa} grande /></div>
		{/if}
	</div>
	<div class="lado">
		<form method="POST" novalidate use:enhance>
			<nav aria-label="Acceso" class:segunda={nuevo}>
				<a href="/login" aria-current={nuevo ? undefined : 'page'}>Ingresar</a>
				<a href="/registro" aria-current={nuevo ? 'page' : undefined}>Crear cuenta</a>
			</nav>
			<h1 class="oculto">{nuevo ? 'Crear cuenta' : 'Ingresar'}</h1>
			{#if nuevo}
				<label class="campo"
					>Nombre
					<span class="caja">
						<svg viewBox="0 0 24 24" aria-hidden="true"
							><path d="M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4 21a8 7 0 0 1 16 0" /></svg
						>
						<input name="nombre" autocomplete="name" value={form?.nombre ?? ''} />
					</span>
					{@render error(errores?.nombre)}
				</label>
			{/if}
			<label class="campo"
				>Email
				<span class="caja">
					<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18v12H3zM3 7l9 7 9-7" /></svg>
					<input type="email" name="email" autocomplete="email" value={form?.email ?? ''} />
				</span>
				{@render error(errores?.email)}
			</label>
			<div class="campo">
				<label for="clave">Contraseña</label>
				<span class="caja">
					<svg viewBox="0 0 24 24" aria-hidden="true"
						><path d="M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4" /></svg
					>
					<input
						id="clave"
						name="password"
						type={ver ? 'text' : 'password'}
						autocomplete={nuevo ? 'new-password' : 'current-password'}
					/>
					<button
						type="button"
						class="ojo"
						aria-label="Mostrar contraseña"
						aria-pressed={ver}
						title={ver ? 'Ocultar contraseña' : 'Ver contraseña'}
						onclick={() => (ver = !ver)}
					>
						<svg viewBox="0 0 24 24" aria-hidden="true">
							<path
								d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.500 6.500-10 6.500S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6"
							/>
							{#if ver}<path d="M4 20 20 4" />{/if}
						</svg>
					</button>
				</span>
				{@render error(errores?.password)}
			</div>
			{#if nuevo}
				<label class="campo"
					>Repetir contraseña
					<span class="caja">
						<svg viewBox="0 0 24 24" aria-hidden="true"
							><path d="M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4" /></svg
						>
						<input
							type={ver ? 'text' : 'password'}
							name="confirmacion"
							autocomplete="new-password"
						/>
					</span>
					{@render error(errores?.confirmacion)}
				</label>
			{/if}
			<button class="accion principal">{nuevo ? 'Crear cuenta' : 'Ingresar'}</button>
			{#if form?.pendiente}
				<p role="status">
					{nuevo
						? 'Datos recibidos. La creación de cuentas se habilita en la próxima etapa.'
						: 'Datos recibidos. El inicio de sesión se habilita en la próxima etapa.'}
				</p>
			{/if}
		</form>
	</div>
</div>

<style>
	.partes {
		display: grid;
		min-height: calc(100svh - var(--cabecera));
	}
	.foto {
		position: relative;
		min-height: 14rem;
	}
	img {
		position: absolute;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.firma {
		display: none;
	}
	.lado {
		display: grid;
		place-items: center;
		padding: 1.5rem var(--margen) 3rem;
	}
	form {
		display: grid;
		gap: 1.25rem;
		width: min(100%, 28rem);
		padding: 0.5rem clamp(1.1rem, 3vw, 2rem) 2rem;
		border-radius: 12px;
		background: #fff;
		box-shadow: 0 14px 40px rgb(8 20 38 / 0.08);
	}
	/* Las dos entradas como solapas, igual que en el panel */
	nav {
		position: relative;
		display: grid;
		grid-template-columns: 1fr 1fr;
		margin-bottom: 0.75rem;
		border-bottom: 1px solid #0e2a4f1f;
	}
	nav::after {
		content: '';
		position: absolute;
		bottom: -1px;
		left: 0;
		width: 50%;
		height: 3px;
		border-radius: 3px 3px 0 0;
		background: var(--color-arena);
	}
	nav.segunda::after {
		translate: 100% 0;
	}
	nav a {
		display: grid;
		place-items: center;
		min-height: 4rem;
		font-family: var(--font-serif);
		font-size: 1.4rem;
		color: var(--color-texto-suave);
	}
	nav a:hover,
	nav a[aria-current] {
		color: var(--color-marca);
	}
	.oculto {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}
	.caja {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding-inline: 1rem;
		border-radius: 8px;
		background: #f3f5f8;
	}
	.caja:focus-within {
		outline: 2px solid var(--color-marca);
		outline-offset: -1px;
	}
	.caja svg {
		flex: none;
		width: 1.35rem;
		height: 1.35rem;
		fill: none;
		stroke: #a8823f;
		stroke-width: 1.6;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	form .caja input {
		flex: 1;
		min-width: 0;
		min-height: 3.25rem;
		padding-inline: 0;
		border: 0;
		background: transparent;
		outline: none;
	}
	.caja button {
		min-height: 2.75rem;
		font-size: 0.85rem;
		font-weight: 700;
		cursor: pointer;
	}
	form :global(.accion) {
		justify-self: stretch;
		min-height: 3.25rem;
		margin-top: 0.5rem;
	}
	[role='status'] {
		text-align: center;
	}
	@media (min-width: 60rem) {
		.partes {
			grid-template-columns: 1.2fr 1fr;
		}
		.firma {
			display: block;
		}
	}
	.caja .ojo {
		display: grid;
		flex: none;
		place-items: center;
		width: 2.75rem;
		height: 2.75rem;
		margin-right: -0.6rem;
		border-radius: 50%;
		transition: background-color 0.2s;
	}
	.caja .ojo:hover,
	.caja .ojo[aria-pressed='true'] {
		background: #fff;
	}
	.caja .ojo svg {
		stroke: var(--color-marca);
	}
	.error {
		color: var(--color-alerta);
		font-size: 0.8rem;
		font-weight: 600;
	}
	/* Un solo borde de foco: el de la caja entera */
	form .campo .caja input,
	form .campo .caja input:focus {
		border: 0;
		background: transparent;
		outline: none;
		box-shadow: none;
	}
</style>
