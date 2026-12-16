/** Secretos de ejemplo que estuvieron publicados en .env.example. */
const SECRETOS_PUBLICOS = new Set(['cambiar-este-secreto-de-desarrollo']);

/**
 * Valida las variables de entorno al arrancar: si falta algo imprescindible la
 * aplicación no levanta, en vez de fallar más tarde en la primera petición.
 */
export function validateEnv(
  config: Record<string, unknown>,
): Record<string, unknown> {
  const errores: string[] = [];
  const entorno =
    typeof config.NODE_ENV === 'string' ? config.NODE_ENV : 'development';

  if (!config.DATABASE_URL) errores.push('DATABASE_URL es obligatoria');

  const secreto =
    typeof config.JWT_SECRET === 'string' ? config.JWT_SECRET : '';
  if (!secreto) errores.push('JWT_SECRET es obligatoria');
  else if (entorno === 'production') {
    if (secreto.length < 32)
      errores.push(
        'JWT_SECRET debe tener al menos 32 caracteres en producción',
      );
    if (SECRETOS_PUBLICOS.has(secreto))
      errores.push(
        'JWT_SECRET no puede ser el valor de ejemplo publicado en el repositorio',
      );
  }

  // En producción CORS debe listar los orígenes de la Web: con * cualquier
  // sitio podría usar la API con las cookies del usuario.
  const cors =
    typeof config.CORS_ORIGIN === 'string' ? config.CORS_ORIGIN.trim() : '';
  if (entorno === 'production' && (cors === '' || cors === '*')) {
    errores.push(
      'CORS_ORIGIN debe listar los orígenes de la Web en producción (nunca *)',
    );
  }

  for (const clave of [
    'PORT',
    'ENVIO_GRATIS_DESDE',
    'SEGUIMIENTO_PASO_SEGUNDOS',
    'IMAGEN_MAX_MB',
    'SMTP_PORT',
    'THROTTLE_AUTH_LIMITE',
  ]) {
    const valor = config[clave];
    if (
      valor !== undefined &&
      valor !== '' &&
      !Number.isFinite(Number(valor))
    ) {
      errores.push(`${clave} debe ser numérica`);
    }
  }

  const nivelLog = typeof config.LOG_LEVEL === 'string' ? config.LOG_LEVEL : '';
  if (
    nivelLog &&
    !['error', 'warn', 'info', 'http', 'verbose', 'debug', 'silly'].includes(
      nivelLog,
    )
  ) {
    errores.push(
      'LOG_LEVEL debe ser error, warn, info, http, verbose, debug o silly',
    );
  }

  // Cookies de sesión: SameSite=None solo funciona con Secure (HTTPS).
  const texto = (clave: string) =>
    typeof config[clave] === 'string' ? config[clave] : '';
  const sameSite = texto('COOKIE_SAMESITE').toLowerCase();
  if (sameSite && !['lax', 'strict', 'none'].includes(sameSite)) {
    errores.push('COOKIE_SAMESITE debe ser lax, strict o none');
  }
  const secure = texto('COOKIE_SECURE') || String(entorno === 'production');
  if (sameSite === 'none' && secure !== 'true') {
    errores.push('COOKIE_SAMESITE=none exige COOKIE_SECURE=true (HTTPS)');
  }

  if (errores.length) {
    throw new Error(`Configuración inválida:\n - ${errores.join('\n - ')}`);
  }
  return config;
}
