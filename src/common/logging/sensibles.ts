/**
 * Ocultamiento de información sensible antes de escribir en los logs.
 *
 * Se oculta el valor de cualquier campo cuyo nombre indique una credencial
 * (contraseñas, tokens, secretos, tarjetas, cookies...), sin importar dónde
 * aparezca: body, query string o metadatos de un log.
 */

const OCULTO = '***';

/** Nombres de campo cuyo valor nunca debe quedar escrito en un log. */
const CAMPO_SENSIBLE =
  /pass(word)?|contrase[nñ]a|token|secret|authorization|cookie|cvv|tarjeta|card|api[-_]?key/i;

export function esCampoSensible(clave: string): boolean {
  return CAMPO_SENSIBLE.test(clave);
}

/** Copia del valor con los campos sensibles reemplazados por "***". */
export function ocultarSensibles(valor: unknown, profundidad = 0): unknown {
  if (profundidad > 8) return '[...]';
  if (Array.isArray(valor))
    return valor.map((v) => ocultarSensibles(v, profundidad + 1));
  if (valor && typeof valor === 'object') {
    return Object.fromEntries(
      Object.entries(valor as Record<string, unknown>).map(([clave, v]) => [
        clave,
        esCampoSensible(clave) ? OCULTO : ocultarSensibles(v, profundidad + 1),
      ]),
    );
  }
  return valor;
}

/**
 * Oculta los parámetros sensibles del query string de una URL:
 * /auth/verificar-email?token=abc&x=1 -> /auth/verificar-email?token=***&x=1
 */
export function ocultarEnUrl(url: string): string {
  const i = url.indexOf('?');
  if (i < 0) return url;
  const query = url
    .slice(i + 1)
    .split('&')
    .map((par) => {
      const [clave] = par.split('=');
      let nombre = clave;
      try {
        nombre = decodeURIComponent(clave);
      } catch {
        // Clave mal codificada: se evalúa tal cual.
      }
      return esCampoSensible(nombre) ? `${clave}=${OCULTO}` : par;
    })
    .join('&');
  return `${url.slice(0, i)}?${query}`;
}

/**
 * Identificador de petición que envía el cliente en x-request-id. Solo se
 * acepta si es corto y sin caracteres de control, para que no permita
 * inyectar líneas falsas en los logs; si no, se genera uno nuevo.
 */
export function requestIdValido(valor: unknown): string | undefined {
  return typeof valor === 'string' && /^[A-Za-z0-9._-]{1,100}$/.test(valor)
    ? valor
    : undefined;
}
