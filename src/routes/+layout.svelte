<script lang="ts">
  // Tailwind v4 + tokens de shadcn. El gradiente glass de :global(body) de abajo GANA:
  // los estilos :global de Svelte van sin @layer, así que pisan el @layer base de Tailwind.
  import '../app.css';
  import '@fontsource/league-gothic';
  import type { Snippet } from 'svelte';
  import { afterNavigate } from '$app/navigation';
  import favicon from '$lib/assets/favicon.svg';
  import TopNav from '$lib/TopNav.svelte';

  let { children }: { children: Snippet } = $props();

  // El scroll vive en el panel, no en la ventana: hay que regresarlo arriba al cambiar de famoso.
  let panel: HTMLElement;
  afterNavigate(() => panel.scrollTo(0, 0));
</script>

<svelte:head>
  <link rel="icon" href={favicon} />
</svelte:head>

<TopNav />
<main>
  <div class="work-scroll" bind:this={panel}>
    {@render children()}
  </div>
</main>

<style>
  :global(:root) {
    --topnav-height: 64px;
    --dorado: #f4cf7a;
    --tinta: #2a0a10;
  }

  :global(html, body) {
    margin: 0;
    padding: 0;
    height: 100%;
  }
  :global(body) {
    min-height: 100vh;
    background: linear-gradient(135deg, #8e1b2f 0%, #1f060c 100%);
    background-attachment: fixed;
    color: rgba(255, 255, 255, 0.95);
    font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  }

  :global(:focus-visible) {
    outline: 2px solid var(--dorado);
    outline-offset: 2px;
  }

  /* Letra de cartel de cine, para el nombre del famoso y los títulos. */
  :global(.cartel) {
    margin: 0;
    font-family: 'League Gothic', 'Arial Narrow', sans-serif;
    font-size: clamp(3.25rem, 7vw, 7rem);
    font-weight: 400;
    line-height: 0.98;
    text-transform: uppercase;
    text-wrap: balance;
    overflow-wrap: break-word;
  }

  /* Scrollbars custom: pastilla redondeada elegante sobre el fondo. */
  :global(*) {
    scrollbar-width: auto;
    scrollbar-color: rgba(255, 255, 255, 0.55) rgba(255, 255, 255, 0.1);
  }
  :global(::-webkit-scrollbar) {
    width: 14px;
    height: 14px;
  }
  :global(::-webkit-scrollbar-track) {
    background: rgba(255, 255, 255, 0.07);
    border-radius: 999px;
  }
  :global(::-webkit-scrollbar-thumb) {
    background: rgba(255, 255, 255, 0.55);
    border-radius: 999px;
    border: 3px solid transparent;
    background-clip: padding-box;
  }
  :global(::-webkit-scrollbar-thumb:hover) {
    background: rgba(255, 255, 255, 0.78);
    background-clip: padding-box;
  }

  /* Panel principal glass — mismo lenguaje que la barra. A todo el ancho (sin sidebar). */
  main {
    position: fixed;
    top: calc(2rem + var(--topnav-height));
    left: 1rem;
    right: 1rem;
    bottom: 1rem;
    box-sizing: border-box;
    background: rgba(255, 255, 255, 0.012);
    backdrop-filter: blur(8px) saturate(110%);
    -webkit-backdrop-filter: blur(8px) saturate(110%);
    border: 1px solid #fff;
    border-radius: 16px;
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.08),
      0 4px 16px rgba(0, 0, 0, 0.12);
    overflow: hidden;
  }

  .work-scroll {
    position: absolute;
    top: 16px;
    bottom: 16px;
    left: 0;
    right: 0;
    overflow-y: auto;
    overflow-x: hidden;
    padding: 0 16px;
  }
</style>
