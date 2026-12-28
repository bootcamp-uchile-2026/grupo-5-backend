import { validateEnv } from './env.validation';

const base = {
  DATABASE_URL: 'postgresql://u:p@localhost:5432/db',
  JWT_SECRET: 'a'.repeat(48),
};

describe('validación de variables de entorno', () => {
  it('en desarrollo acepta CORS_ORIGIN=*', () => {
    expect(() => validateEnv({ ...base, CORS_ORIGIN: '*' })).not.toThrow();
  });

  it('en producción exige CORS_ORIGIN con orígenes concretos', () => {
    const prod = { ...base, NODE_ENV: 'production' };
    expect(() => validateEnv({ ...prod, CORS_ORIGIN: '*' })).toThrow(
      /CORS_ORIGIN/,
    );
    expect(() => validateEnv(prod)).toThrow(/CORS_ORIGIN/);
    expect(() =>
      validateEnv({ ...prod, CORS_ORIGIN: 'https://web.leeconnos.cl' }),
    ).not.toThrow();
  });

  it('en producción rechaza el secreto JWT de ejemplo y los secretos cortos', () => {
    const prod = {
      ...base,
      NODE_ENV: 'production',
      CORS_ORIGIN: 'https://web.leeconnos.cl',
    };
    expect(() =>
      validateEnv({
        ...prod,
        JWT_SECRET: 'cambiar-este-secreto-de-desarrollo',
      }),
    ).toThrow(/valor de ejemplo/);
    expect(() => validateEnv({ ...prod, JWT_SECRET: 'corto' })).toThrow(
      /32 caracteres/,
    );
  });

  it('exige JWT_SECRET y DATABASE_URL', () => {
    expect(() => validateEnv({})).toThrow(/DATABASE_URL[\s\S]*JWT_SECRET/);
  });
});
