<script lang="ts">
	// Lo que se muestra en el panel cuando no hay foto: bienvenida, sin resultado o error.
	import type { Snippet } from 'svelte';

	let { titulo, children }: { titulo: string; children: Snippet } = $props();
</script>

<section>
	<h1 class="cartel">{titulo}</h1>
	{@render children()}
</section>

<style>
	section {
		min-height: 100%;
		box-sizing: border-box;
		padding: 1rem;
		display: grid;
		align-content: center;
		justify-items: center;
		gap: 1rem;
		text-align: center;
		font-size: 1.1rem;
	}
	section :global(p) {
		margin: 0;
		max-width: 40rem;
		overflow-wrap: anywhere;
		text-wrap: balance;
	}
	section :global(.pastilla) {
		padding: 0.6rem 1.1rem;
		font: inherit;
		font-size: 1rem;
		color: #fff;
		text-decoration: none;
		background: transparent;
		border: 1px solid var(--dorado);
		border-radius: 999px;
		cursor: pointer;
		transition: background 0.18s ease;
	}
	section :global(.pastilla:hover) {
		background: rgba(255, 255, 255, 0.12);
	}
</style>
