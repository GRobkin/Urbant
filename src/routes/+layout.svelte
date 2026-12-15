<script lang="ts">
	import './layout.css';
	import sello from '#lib/assets/sello.svg';
	import Marco from '#lib/components/ui/Marco.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={sello} />
	<title>Urbant · Inmobiliaria</title>
</svelte:head>

<Marco>
	{@render children()}
</Marco>
