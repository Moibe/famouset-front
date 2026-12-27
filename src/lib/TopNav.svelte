<script lang="ts">
	// Barra superior "de vidrio" con tilt 3D al pasar el mouse: la marca y el buscador.
	import { goto } from '$app/navigation';
	import { page } from '$app/state';

	let tiltX = $state(0);
	let tiltY = $state(0);

	function handleMove(e: MouseEvent) {
		const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
		const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
		const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
		const MAX = 1.2;
		tiltX = -ny * MAX;
		tiltY = nx * MAX;
	}
	function handleLeave() {
		tiltX = 0;
		tiltY = 0;
	}

	// Sin JavaScript el formulario funciona igual (GET a /?nombre=…). Con él, invalidateAll hace
	// que repetir el mismo nombre sí vuelva a preguntar, por si la vez anterior falló.
	function buscar(e: SubmitEvent) {
		e.preventDefault();
		const nombre = String(new FormData(e.currentTarget as HTMLFormElement).get('nombre')).trim();
		(document.activeElement as HTMLElement | null)?.blur(); // cierra el teclado del celular
		goto(nombre ? `/?${new URLSearchParams({ nombre })}` : '/', { invalidateAll: true });
	}
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<header
	class="topnav"
	style="transform: perspective(900px) rotateX({tiltX}deg) rotateY({tiltY}deg);"
	onmousemove={handleMove}
	onmouseleave={handleLeave}
>
	<a href="/" class="brand" aria-label="famouset, inicio">
		<svg class="brand-ico" viewBox="0 0 24 24" aria-hidden="true">
			<path
				d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"
			/>
		</svg>
		<span class="brand-title">famouset</span>
	</a>

	<form id="buscador" action="/" role="search" onsubmit={buscar}>
		<input
			type="search"
			name="nombre"
			value={page.url.searchParams.get('nombre') ?? ''}
			placeholder="Nombre de un famoso"
			aria-label="Nombre de un famoso"
			maxlength="100"
			autocomplete="off"
			autocapitalize="words"
			spellcheck="false"
			enterkeyhint="search"
		/>
		<button>Buscar</button>
	</form>
</header>

<style>
	.topnav {
		position: fixed;
		top: 1rem;
		left: 1rem;
		right: 1rem;
		height: var(--topnav-height, 64px);
		padding: 0 1.25rem;
		box-sizing: border-box;
		display: grid;
		grid-template-columns: 1fr minmax(0, 36rem) 1fr;
		align-items: center;
		gap: 1rem;
		background: rgba(255, 255, 255, 0.012);
		backdrop-filter: blur(8px) saturate(110%);
		-webkit-backdrop-filter: blur(8px) saturate(110%);
		border: 1px solid #fff;
		border-radius: 16px;
		box-shadow:
			inset 0 1px 0 rgba(255, 255, 255, 0.08),
			0 4px 16px rgba(0, 0, 0, 0.12);
		transition: transform 0.18s ease-out;
		will-change: transform;
		z-index: 9;
	}
	/* Mientras se escribe, la barra se queda quieta. */
	.topnav:focus-within {
		transform: none !important;
	}

	.brand {
		justify-self: start;
		display: flex;
		align-items: center;
		gap: 0.65rem;
		color: rgba(255, 255, 255, 0.98);
		text-decoration: none;
		border-radius: 8px;
		padding: 0.25rem 0.4rem;
		transition: background 0.18s ease;
		user-select: none;
	}
	.brand:hover {
		background: rgba(255, 255, 255, 0.05);
	}
	.brand-ico {
		width: 24px;
		height: 24px;
		flex-shrink: 0;
		fill: var(--dorado);
	}
	.brand-title {
		font-size: 1.2rem;
		letter-spacing: 0.005em;
		text-shadow:
			0 0 10px rgba(255, 255, 255, 0.28),
			0 0 24px rgba(255, 255, 255, 0.14);
	}

	form {
		display: flex;
		gap: 0.5rem;
	}
	input {
		flex: 1;
		min-width: 0;
		height: 42px;
		box-sizing: border-box;
		padding: 0 0.9rem;
		/* 16px o más: con menos, iOS hace zoom al tocar el campo. */
		font: inherit;
		font-size: 1rem;
		color: #fff;
		background: rgba(255, 255, 255, 0.12);
		border: 1px solid rgba(255, 255, 255, 0.35);
		border-radius: 10px;
	}
	input::placeholder {
		color: rgba(255, 255, 255, 0.72);
	}
	input::-webkit-search-cancel-button {
		display: none;
	}
	button {
		height: 42px;
		padding: 0 1.1rem;
		font: inherit;
		font-weight: 650;
		color: var(--tinta);
		background: var(--dorado);
		border: 0;
		border-radius: 10px;
		cursor: pointer;
		transition: filter 0.18s ease;
	}
	button:hover {
		filter: brightness(1.08);
	}

	@media (max-width: 680px) {
		.topnav {
			padding: 0 0.6rem;
			grid-template-columns: auto minmax(0, 1fr);
			gap: 0.4rem;
		}
		.brand {
			gap: 0;
			padding: 0.25rem;
		}
		.brand-title {
			display: none;
		}
		button {
			padding: 0 0.85rem;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.topnav {
			transform: none !important;
		}
	}
</style>
