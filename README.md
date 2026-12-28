# famouset-front

La página de [famouset](https://github.com/Moibe/famouset): escribes el nombre de un famoso y ves su foto,
con su autor y su licencia. SvelteKit, puerto 5300.

```bash
npm install
npm run dev      # http://localhost:5300, usa la API publicada
```

Para probar con la API en tu máquina, crea un `.env` con `API_URL=http://127.0.0.1:8009`.

- La búsqueda va en la dirección (`/?nombre=salma hayek`): se puede compartir y funciona sin JavaScript.
- A la API le pregunta el servidor de la página (`src/routes/+page.server.ts`), no el navegador.
  La imagen sí la pide el navegador, directo a `/foto/imagen`, con el archivo de la foto en la dirección
  (`&foto=`): si para esa búsqueda cambia la foto, no se queda con la que ya tenía guardada.
- Con un personaje (`/?nombre=James Bond`) dice quién lo interpreta y liga a los demás actores
  (`/?nombre=James Bond&actor=Roger Moore`).
- Los dos colores del fondo están en `src/routes/+layout.svelte`.
- shadcn-svelte ya está listo: `npx shadcn-svelte@latest add button -y`.

## Deploy

Cada push a `main` despliega al droplet (`.github/workflows/deploy.yml`): pm2 `famouset-front` en
`127.0.0.1:5300`. nginx lo publica en `famouset.splashmix.ink` (repo `nx-routes`).
