<!-- Lo que tiene el inmueble, con íconos de línea dorados como los datos sobre la foto -->
<script lang="ts">
	let { rasgos }: { rasgos: string[] } = $props();

	const trazos: Record<string, string> = {
		'Luz y agua en la puerta': 'M13 2 5 13h6l-1 9 8-11h-6z',
		'Apto para construir': 'M3 21h18M6 21V4h3v17M9 5h12M6 9l6-4M18 5v6M15 11h6v4h-6z',
		Jardín: 'M12 21v-9M12 12c0-4 3-7 7-7 0 4-3 7-7 7M12 15c0-3-3-6-7-6 0 3 3 6 7 6M5 21h14',
		Parrillero: 'M4 10h16a8 6 0 0 1-16 0M8 15.5 6 21M16 15.5 18 21M9 6V3M12 6V4M15 6V3',
		Piscina:
			'M3 18c1.5 0 1.5 1.5 3 1.5S7.500 18 9 18s1.500 1.500 3 1.500 1.500-1.500 3-1.500 1.500 1.500 3 1.500 1.500-1.500 3-1.500M8 15V6a2 2 0 0 1 4 0M16 15V6a2 2 0 0 1 4 0M8 9h8M8 13h8',
		Balcón: 'M7 12V5a5 3 0 0 1 10 0v7M3 12h18M4 12v9M20 12v9M8 12v9M12 12v9M16 12v9M3 21h18',
		Terraza: 'M12 3v18M3 11a9 8 0 0 1 18 0zM7 21h10',
		Patio: 'M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8M3 21h18M5 21v-6h4v6M15 21v-6h4v6',
		Calefacción: 'M5 5v14M10 5v14M15 5v14M20 5v14M3 8h19M3 16h19',
		Ascensor: 'M5 3h14v18H5zM9 10l3-3 3 3M9 14l3 3 3-3',
		Amueblado: 'M5 11V7h14v4M3 11h3v4h12v-4h3v7H3zM6 18v2M18 18v2',
		Portería: 'M12 4a7 7 0 0 1 7 7v4H5v-4a7 7 0 0 1 7-7M3 18h18M12 4V2'
	};
	// Lo escrito por un cliente puede ser cualquier cosa: marca neutra
	const OTRO = 'M5 12.500 10 17.500 19 7';
</script>

<ul class="rasgos">
	{#each rasgos as r (r)}
		<li>
			<svg viewBox="0 0 24 24" aria-hidden="true"><path d={trazos[r] ?? OTRO} /></svg>
			{r}
		</li>
	{/each}
</ul>

<style>
	ul {
		display: flex;
		flex-wrap: wrap;
		gap: 2rem clamp(2rem, 4vw, 4rem);
	}
	li {
		display: grid;
		justify-items: center;
		align-content: start;
		gap: 1rem;
		max-width: 11rem;
		text-align: center;
		font-weight: 600;
		transition: translate 0.25s;
	}
	li:hover {
		translate: 0 -4px;
	}
	svg {
		width: clamp(3rem, 5vw, 4.5rem);
		height: auto;
		fill: none;
		stroke: #ecd2a0;
		stroke-width: 1.1;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
</style>
