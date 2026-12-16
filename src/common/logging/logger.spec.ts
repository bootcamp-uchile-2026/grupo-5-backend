import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { RequestContext } from '../context/request-context';
import { crearLogger } from './logger';

describe('logger con archivos y rotación diaria', () => {
  let dir: string;

  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'leeconnos-logs-'));
  });

  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it('escribe JSON con el requestId de la petición y sin datos sensibles', async () => {
    const logger = crearLogger({ LOG_DIR: dir, LOG_LEVEL: 'info' });

    RequestContext.run({ requestId: 'req-123' }, () => {
      logger.log(
        { message: 'login', body: { email: 'a@b.cl', password: 'secreta' } },
        'Prueba',
      );
      // Así lo llama el Logger de Nest: (mensaje, stack, contexto).
      logger.error(
        { message: 'falló algo', refreshToken: 'abc' },
        undefined,
        'Prueba',
      );
    });
    // Los transports escriben de forma asíncrona.
    await new Promise((r) => setTimeout(r, 300));

    // Un archivo por día (fecha local del servidor) para todos los eventos y
    // otro solo para los errores.
    const archivos = readdirSync(dir);
    const general = archivos.find((a) =>
      /^leeconnos-\d{4}-\d{2}-\d{2}\.log$/.test(a),
    );
    const deErrores = archivos.find((a) =>
      /^leeconnos-error-\d{4}-\d{2}-\d{2}\.log$/.test(a),
    );
    expect(general).toBeDefined();
    expect(deErrores).toBeDefined();

    const eventos = readFileSync(join(dir, general!), 'utf8')
      .trim()
      .split('\n')
      .map((l) => JSON.parse(l) as Record<string, unknown>);
    expect(eventos).toHaveLength(2);
    for (const evento of eventos) {
      expect(evento.requestId).toBe('req-123');
      expect(evento.context).toBe('Prueba');
      expect(evento.timestamp).toBeDefined();
    }
    expect(eventos[0].body).toEqual({ email: 'a@b.cl', password: '***' });
    expect(eventos[1].refreshToken).toBe('***');
    expect(eventos[1].stack).toBeUndefined();

    const errores = readFileSync(join(dir, deErrores!), 'utf8').trim();
    expect(errores.split('\n')).toHaveLength(1);
    expect(errores).toContain('falló algo');
    expect(errores).not.toContain('secreta');
  });
});
