import { env } from '$env/dynamic/private';
import type { PageServerLoad } from './$types';

const API = env.API_URL || 'https://famouset-api.splashmix.ink';

type Foto = {
	nombre: string;
	descripcion: string | null;
	foto_url: string;
	autor: string | null;
	licencia: string | null;
	licencia_url: string | null;
	fuente_url: string;
	personaje: {
		nombre: string;
		voz: boolean;
		articulo_url: string | null;
		otros: string[];
	} | null;
};

export const load: PageServerLoad = async ({ url }) => {
	const nombre = (url.searchParams.get('nombre') ?? '').trim().slice(0, 100);
	if (!nombre) return { nombre };

	// Con un personaje: a cuál de los que lo interpretan. Sin él, la API da al más famoso.
	const actor = (url.searchParams.get('actor') ?? '').trim().slice(0, 100);
	const consulta = new URLSearchParams({ nombre, ...(actor && { actor }) });
	try {
		// El fetch de Node, no el que da SvelteKit en `load`: ese arma un Request, y Node 22 ahí pierde
		// el signal, así que el límite de tiempo nunca se cumplía.
		const r = await fetch(`${API}/foto?${consulta}`, { signal: AbortSignal.timeout(30_000) });
		if (r.ok) {
			const foto: Foto = await r.json();
			// El navegador guarda un día lo que baja de cada dirección. Por eso la de la imagen dice qué foto
			// es: si a esta búsqueda le toca otra, se baja la nueva y no sale la que ya tenía. La API lo ignora.
			consulta.set('foto', foto.foto_url.split('/').pop()!);
			return { nombre, foto, imagen: `${API}/foto/imagen?${consulta}` };
		}
		// 404: no hay nadie con ese nombre y foto. 422: lo que se escribió no es un nombre ("!!!").
		if (r.status === 404 || r.status === 422) return { nombre, error: 'no-esta' as const };
		console.error(`La API contestó ${r.status} al buscar «${nombre}»`);
	} catch (e) {
		console.error(`No se pudo consultar la API al buscar «${nombre}»:`, e);
	}
	return { nombre, error: 'fallo' as const };
};
