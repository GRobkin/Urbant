<script lang="ts">
	import Funcionario from '#lib/components/ui/Funcionario.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<svelte:head>
	<title>Funcionarios · Urbant</title>
</svelte:head>

<Funcionario casas={data.casas} solicitudes={data.solicitudes} filtro={data.estado} {form} />
