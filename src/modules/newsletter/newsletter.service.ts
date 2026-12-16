import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { RecursoNoEncontradoException } from '../../common/exceptions/app.exceptions';
import { MailService } from '../mail/mail.service';
import { SuscripcionNewsletter } from './entities/suscripcion-newsletter.entity';

@Injectable()
export class NewsletterService {
  constructor(
    @InjectRepository(SuscripcionNewsletter)
    private readonly repo: Repository<SuscripcionNewsletter>,
    private readonly mail: MailService,
  ) {}

  /** Idempotente: si el email ya estaba (activo o dado de baja) queda activo. */
  async suscribir(
    email: string,
    usuarioId: string | null = null,
  ): Promise<SuscripcionNewsletter> {
    const { suscripcion, nueva } = await this.registrar(
      this.repo.manager,
      email,
      usuarioId,
    );
    if (nueva) await this.avisar(suscripcion);
    return suscripcion;
  }

  /**
   * Deja la suscripción activa usando `tx` (puede ser parte de otra
   * transacción, como el registro). No envía el correo: eso lo hace avisar(),
   * después de confirmar la transacción.
   */
  async registrar(
    tx: EntityManager,
    email: string,
    usuarioId: string | null = null,
  ): Promise<{ suscripcion: SuscripcionNewsletter; nueva: boolean }> {
    const existente = await tx.findOneBy(SuscripcionNewsletter, { email });
    if (existente?.activa) {
      if (usuarioId && !existente.usuarioId) {
        await tx.update(SuscripcionNewsletter, { email }, { usuarioId });
        existente.usuarioId = usuarioId;
      }
      return { suscripcion: existente, nueva: false };
    }
    if (existente) {
      await tx.update(
        SuscripcionNewsletter,
        { email },
        {
          activa: true,
          bajaEn: null,
          usuarioId: usuarioId ?? existente.usuarioId,
        },
      );
    } else {
      await tx.insert(SuscripcionNewsletter, {
        email,
        activa: true,
        usuarioId,
      });
    }
    return {
      suscripcion: await tx.findOneByOrFail(SuscripcionNewsletter, { email }),
      nueva: true,
    };
  }

  /** Correo de bienvenida con el enlace para darse de baja. */
  async avisar(suscripcion: SuscripcionNewsletter): Promise<void> {
    const email = suscripcion.email;
    await this.mail.enviar({
      para: email,
      asunto: 'Te suscribiste a las novedades de LeeConNos',
      texto:
        'Te contaremos los lanzamientos y las recomendaciones de nuestros libreros.',
      enlace: this.mail.enlaceFront(
        `/newsletter/baja?token=${suscripcion.tokenBaja}`,
      ),
    });
  }

  async darDeBajaPorToken(token: string): Promise<SuscripcionNewsletter> {
    const suscripcion = await this.repo.findOneBy({ tokenBaja: token });
    if (!suscripcion)
      throw new RecursoNoEncontradoException('una suscripción', token);
    return this.desactivar(suscripcion);
  }

  async darDeBajaPorEmail(email: string): Promise<void> {
    const suscripcion = await this.repo.findOneBy({ email });
    if (suscripcion) await this.desactivar(suscripcion);
  }

  listar(): Promise<SuscripcionNewsletter[]> {
    return this.repo.find({
      where: { activa: true },
      order: { creadoEn: 'DESC' },
    });
  }

  private async desactivar(
    s: SuscripcionNewsletter,
  ): Promise<SuscripcionNewsletter> {
    if (s.activa) {
      s.activa = false;
      s.bajaEn = new Date();
      await this.repo.update(
        { email: s.email },
        { activa: false, bajaEn: s.bajaEn },
      );
    }
    return s;
  }
}
