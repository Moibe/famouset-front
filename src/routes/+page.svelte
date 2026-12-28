<script lang="ts">
	import { navigating } from '$app/state';
	import Aviso from '$lib/Aviso.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const EJEMPLOS = ['Salma Hayek', 'El Santo', 'Frida Kahlo', 'Cantinflas'];

	const destino = $derived(navigating.to?.url.searchParams);
	const buscando = $derived(destino?.get('actor') || destino?.get('nombre'));

	// Guardan cuál imagen ya cargó o falló: al cambiar de famoso dejan de coincidir solas.
	let cargada = $state<string>();
	let fallida = $state<string>();

	// Si la API no pudo dar la imagen se intenta directo de Wikimedia; si tampoco, ya no se espera más.
	function imagenFallo() {
		if (fallida === data.imagen) cargada = data.imagen;
		else fallida = data.imagen;
	}

	const autor = $derived(
		!data.foto?.autor || data.foto.autor === 'Unknown author' ? 'autor desconocido' : data.foto.autor
	);
	const licencia = $derived(
		data.foto?.licencia === 'Public domain' ? 'Dominio público' : data.foto?.licencia
	);

	// «interpreta a» + «James Bond», «interpreta al» + «Guasón», «le da la voz a la» + «Hormiga Atómica».
	// Con un título también es «al» aunque el nombre venga sin artículo: «al Capitán América».
	const papel = $derived.by(() => {
		const personaje = data.foto?.personaje;
		if (!personaje) return;
		const [, articulo, resto = personaje.nombre] =
			personaje.nombre.match(/^(el|la|los|las) (.+)$/i) ?? [];
		const titulo = /^(profesor|doctor|dr\.|señor|sr\.|capitán) /i.test(resto);
		const cual = articulo?.toLowerCase() ?? (titulo ? 'el' : '');
		const a = cual === 'el' ? 'al' : `a ${cual}`.trim();
		return { ...personaje, nombre: resto, que: `${personaje.voz ? 'le da la voz' : 'interpreta'} ${a}` };
	});
</script>

<svelte:head>
	<title>{data.foto ? `${data.foto.nombre} · famouset` : 'famouset'}</title>
	{#if data.foto}
		<!-- Para que al compartir la liga se vea la foto, con su crédito. -->
		<meta property="og:title" content={data.foto.nombre} />
		<meta
			property="og:description"
			content={[
				data.foto.descripcion,
				papel && `${papel.que} ${papel.nombre}`,
				`Foto: ${autor}`,
				licencia
			]
				.filter(Boolean)
				.join(' · ')}
		/>
		<meta property="og:image" content={data.imagen} />
	{:else}
		<meta name="description" content="Escribe el nombre de un famoso y mira su foto." />
	{/if}
</svelte:head>

{#if buscando}
	<section class="ficha" aria-busy="true">
		<div class="marco espera"></div>
		<div class="texto">
			<div class="quien">
				<p class="descripcion">Buscando a</p>
				<p class="cartel tenue">{buscando}</p>
			</div>
		</div>
	</section>
{:else if data.foto}
	<figure class="ficha">
		<div class={['marco', { espera: cargada !== data.imagen }]}>
			<img
				src={fallida === data.imagen ? data.foto.foto_url : data.imagen}
				alt="Foto de {data.foto.nombre}"
				onload={() => (cargada = data.imagen)}
				onerror={imagenFallo}
			/>
		</div>
		<figcaption class="texto">
			<div class="quien">
				<h1 class="cartel">{data.foto.nombre}</h1>
				{#if data.foto.descripcion}
					<p class="descripcion">{data.foto.descripcion}</p>
				{/if}
				{#if papel}
					<p class="papel">
						{papel.que}
						{#if papel.articulo_url}
							<a href={papel.articulo_url} target="_blank" rel="noopener">{papel.nombre}</a>
						{:else}
							{papel.nombre}
						{/if}
					</p>
					{#if papel.otros.length}
						<p class="otros">
							También:
							{#each papel.otros as otro, i}
								{i ? ' · ' : ''}<a href="/?{new URLSearchParams({ nombre: data.nombre, actor: otro })}"
									>{otro}</a
								>
							{/each}
						</p>
					{/if}
				{/if}
			</div>
			<p class="credito">
				Foto: {autor}<br />
				{#if licencia}
					{#if data.foto.licencia_url?.startsWith('http')}
						<a href={data.foto.licencia_url} target="_blank" rel="noopener">{licencia}</a>
					{:else}
						{licencia}
					{/if}
					·
				{/if}
				<a href={data.foto.fuente_url} target="_blank" rel="noopener">Wikimedia Commons</a>
			</p>
		</figcaption>
	</figure>
{:else if data.error === 'no-esta'}
	<Aviso titulo="No encontré esa foto">
		<p>Revisa cómo está escrito «{data.nombre}», o prueba con su nombre completo.</p>
	</Aviso>
{:else if data.error}
	<Aviso titulo="No pude buscar">
		<p>Wikimedia, de donde salen las fotos, no contestó. Casi siempre se compone en unos segundos.</p>
		<button class="pastilla" form="buscador">Intentar de nuevo</button>
	</Aviso>
{:else}
	<Aviso titulo="¿A quién buscas?">
		<p>Escribe arriba el nombre de un famoso, o empieza con uno de estos:</p>
		<div class="ejemplos">
			{#each EJEMPLOS as nombre (nombre)}
				<a class="pastilla" href="/?{new URLSearchParams({ nombre })}">{nombre}</a>
			{/each}
		</div>
	</Aviso>
{/if}

<style>
	/* Alto libre dentro del panel: la ventana menos la barra, los márgenes y un respiro. */
	.ficha {
		--alto: calc(100dvh - 10rem);
		min-height: 100%;
		margin: 0;
		display: grid;
		grid-template-columns: minmax(0, auto) minmax(16rem, 28rem);
		place-content: center;
		gap: clamp(1.5rem, 4vw, 4rem);
	}

	.marco {
		align-self: center;
	}
	.marco img {
		display: block;
		max-width: 100%;
		max-height: var(--alto);
		border-radius: 12px;
	}
	/* Mientras no hay imagen, un hueco de foto vertical para que nada brinque al llegar. */
	.marco.espera {
		height: var(--alto);
		max-width: 100%;
		aspect-ratio: 3 / 4;
		border-radius: 12px;
		background: linear-gradient(
				100deg,
				transparent 30%,
				rgba(255, 255, 255, 0.1) 50%,
				transparent 70%
			)
			rgba(255, 255, 255, 0.06);
		background-size: 250% 100%;
		animation: brillo 1.4s linear infinite;
	}
	@keyframes brillo {
		from {
			background-position: 130% 0;
		}
		to {
			background-position: -50% 0;
		}
	}

	/* Tan alto como la foto: el nombre al centro y el crédito a ras de su borde de abajo. */
	.texto {
		display: grid;
		grid-template-rows: 1fr auto;
		gap: 1.5rem;
	}
	.quien {
		align-self: center;
	}
	.tenue {
		opacity: 0.55;
	}
	.descripcion {
		margin: 0.6rem 0 0;
		font-size: 1.15rem;
		color: rgba(255, 255, 255, 0.85);
	}
	.papel {
		margin: 1.4rem 0 0;
		font-size: 1.15rem;
		overflow-wrap: anywhere;
	}
	.otros {
		margin: 0.5rem 0 0;
		line-height: 1.9;
		color: rgba(255, 255, 255, 0.78);
	}
	.otros a {
		white-space: nowrap;
	}
	.credito {
		margin: 0;
		font-size: 0.875rem;
		line-height: 1.6;
		color: rgba(255, 255, 255, 0.78);
		overflow-wrap: anywhere;
	}
	.credito a,
	.papel a,
	.otros a {
		color: inherit;
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	.credito a:hover,
	.papel a:hover,
	.otros a:hover {
		color: #fff;
	}

	.ejemplos {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.6rem;
		margin-top: 0.5rem;
	}

	@media (max-width: 760px) {
		.ficha {
			--alto: 62dvh;
			grid-template-columns: minmax(0, 1fr);
			align-content: start;
			gap: 1.25rem;
		}
		.marco {
			justify-self: center;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.marco.espera {
			animation: none;
		}
	}
</style>
