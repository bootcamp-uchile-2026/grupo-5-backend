import type { ValidationError } from 'class-validator';

/**
 * Traduce al español los mensajes por defecto de class-validator, que vienen
 * en inglés ("email must be an email"). Los mensajes propios de un decorador
 * (por ejemplo el del RUT) ya están en español y se dejan tal cual.
 */

/** Primer número de un mensaje en inglés ("... longer than or equal to 8 ..."). */
const numero = (mensaje: string) =>
  /(-?\d+(?:\.\d+)?)/.exec(mensaje)?.[1] ?? '';
/** Valores permitidos de isIn / isEnum ("... one of the following values: a, b"). */
const valores = (mensaje: string) =>
  mensaje.split(':').slice(1).join(':').trim();

const TRADUCCIONES: Partial<
  Record<string, (campo: string, mensaje: string) => string>
> = {
  whitelistValidation: (c) => `el campo ${c} no está permitido`,
  isDefined: (c) => `${c} es obligatorio`,
  isNotEmpty: (c) => `${c} no puede estar vacío`,
  isString: (c) => `${c} debe ser un texto`,
  isEmail: (c) => `${c} debe ser un correo electrónico válido`,
  isUrl: (c) => `${c} debe ser una URL válida`,
  isUUID: (c) => `${c} debe ser un UUID válido`,
  isBoolean: (c) => `${c} debe ser verdadero o falso`,
  isInt: (c) => `${c} debe ser un número entero`,
  isNumber: (c) => `${c} debe ser un número`,
  isNumberString: (c) => `${c} debe ser un número`,
  isPositive: (c) => `${c} debe ser mayor que 0`,
  min: (c, m) => `${c} debe ser mayor o igual a ${numero(m)}`,
  max: (c, m) => `${c} debe ser menor o igual a ${numero(m)}`,
  minLength: (c, m) => `${c} debe tener al menos ${numero(m)} caracteres`,
  maxLength: (c, m) => `${c} debe tener como máximo ${numero(m)} caracteres`,
  isLength: (c) => `${c} no tiene un largo válido`,
  isDateString: (c) => `${c} debe ser una fecha válida (AAAA-MM-DD)`,
  isISO8601: (c) => `${c} debe ser una fecha válida (AAAA-MM-DD)`,
  isDate: (c) => `${c} debe ser una fecha válida`,
  isIn: (c, m) => `${c} debe ser uno de estos valores: ${valores(m)}`,
  isEnum: (c, m) => `${c} debe ser uno de estos valores: ${valores(m)}`,
  isArray: (c) => `${c} debe ser una lista`,
  arrayNotEmpty: (c) => `${c} debe tener al menos un elemento`,
  arrayMinSize: (c, m) => `${c} debe tener al menos ${numero(m)} elementos`,
  arrayMaxSize: (c, m) => `${c} debe tener como máximo ${numero(m)} elementos`,
  arrayUnique: (c) => `${c} no puede tener elementos repetidos`,
  isObject: (c) => `${c} debe ser un objeto`,
  nestedValidation: (c) => `${c} no tiene un formato válido`,
  matches: (c) => `${c} no tiene un formato válido`,
  isPhoneNumber: (c) => `${c} debe ser un teléfono válido`,
  isPostalCode: (c) => `${c} debe ser un código postal válido`,
  isLatitude: (c) => `${c} debe ser una latitud válida`,
  isLongitude: (c) => `${c} debe ser una longitud válida`,
  isHexColor: (c) => `${c} debe ser un color hexadecimal`,
  isISBN: (c) => `${c} debe ser un ISBN válido`,
};

/** Los mensajes por defecto de class-validator están en inglés. */
const esMensajePorDefecto = (mensaje: string, campo: string) =>
  mensaje.startsWith(`${campo} must`) ||
  mensaje.startsWith(`${campo} should`) ||
  mensaje.startsWith(`each value in ${campo}`) ||
  mensaje.startsWith(`property ${campo} should not exist`) ||
  / must (be|contain|have|not|match)\b/.test(mensaje);

/** Lista plana de mensajes en español, con la ruta del campo (direccion.rut). */
export function mensajesValidacion(
  errores: ValidationError[],
  padre = '',
): string[] {
  return errores.flatMap((error) => {
    const campo = padre ? `${padre}.${error.property}` : error.property;
    const propios = Object.entries(error.constraints ?? {}).map(
      ([regla, mensaje]) => {
        const traducir = TRADUCCIONES[regla];
        return traducir && esMensajePorDefecto(mensaje, error.property)
          ? traducir(campo, mensaje)
          : mensaje;
      },
    );
    return [...propios, ...mensajesValidacion(error.children ?? [], campo)];
  });
}
