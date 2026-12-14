<script lang="ts">
	import Publicar from '#lib/components/ui/Publicar.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<svelte:head>
	<title>Publicar inmueble · Urbant</title>
</svelte:head>

<Publicar casas={data.casas} {form} />
