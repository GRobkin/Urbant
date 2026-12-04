<script lang="ts">
	import Acceso from '#lib/components/ui/Acceso.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<svelte:head>
	<title>Ingresar · Urbant</title>
</svelte:head>

<Acceso nuevo={false} casas={data.casas} {form} />
