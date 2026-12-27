<script lang="ts">
	import { page } from '$app/state';
	import Aviso from '$lib/Aviso.svelte';
</script>

<svelte:head><title>famouset</title></svelte:head>

<Aviso titulo={page.status === 404 ? 'Aquí no hay nada' : 'Algo salió mal'}>
	<a class="pastilla" href="/">Buscar a un famoso</a>
</Aviso>
