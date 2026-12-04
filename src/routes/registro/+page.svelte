<script lang="ts">
	import Acceso from '#lib/components/ui/Acceso.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<svelte:head>
	<title>Crear cuenta · Urbant</title>
</svelte:head>

<Acceso nuevo={true} casas={data.casas} {form} />
