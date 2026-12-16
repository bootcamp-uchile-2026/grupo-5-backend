import {
  esCampoSensible,
  ocultarEnUrl,
  ocultarSensibles,
  requestIdValido,
} from './sensibles';

describe('ocultamiento de datos sensibles en los logs', () => {
  it('reconoce los nombres de campo sensibles', () => {
    for (const clave of [
      'password',
      'passwordActual',
      'nuevaPassword',
      'contraseña',
      'accessToken',
      'refreshToken',
      'idToken',
      'token',
      'tokenPedido',
      'FACEBOOK_APP_SECRET',
      'authorization',
      'cookie',
      'numeroTarjeta',
      'cvv',
    ])
      expect(esCampoSensible(clave)).toBe(true);
    for (const clave of ['email', 'nombre', 'libroId', 'cantidad', 'rut'])
      expect(esCampoSensible(clave)).toBe(false);
  });

  it('oculta los campos sensibles en cualquier nivel del body', () => {
    const body = {
      email: 'camila@leeconnos.cl',
      password: 'ClaveSegura123',
      refreshToken: 'eyJhbGciOi...',
      pago: { tarjeta: { numeroTarjeta: '4111111111111111', cvv: '123' } },
      items: [{ libroId: 'a', token: 'x' }],
    };
    expect(ocultarSensibles(body)).toEqual({
      email: 'camila@leeconnos.cl',
      password: '***',
      refreshToken: '***',
      pago: { tarjeta: '***' },
      items: [{ libroId: 'a', token: '***' }],
    });
    // No modifica el objeto original.
    expect(body.password).toBe('ClaveSegura123');
  });

  it('oculta los parámetros sensibles del query string', () => {
    expect(ocultarEnUrl('/auth/verificar-email?token=abc123&x=1')).toBe(
      '/auth/verificar-email?token=***&x=1',
    );
    expect(ocultarEnUrl('/libros?q=asimov&page=2')).toBe(
      '/libros?q=asimov&page=2',
    );
    expect(ocultarEnUrl('/libros')).toBe('/libros');
  });

  it('solo acepta un x-request-id corto y sin caracteres de control', () => {
    expect(requestIdValido('b0f6f0a2-5f0e-4a36')).toBe('b0f6f0a2-5f0e-4a36');
    expect(requestIdValido('id falso\n[admin] login ok')).toBeUndefined();
    expect(requestIdValido('x'.repeat(101))).toBeUndefined();
    expect(requestIdValido(undefined)).toBeUndefined();
  });
});
