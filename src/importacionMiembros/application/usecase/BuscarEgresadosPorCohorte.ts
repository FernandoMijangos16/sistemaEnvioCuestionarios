import { EgresadosPorCohorteRepository } from '../../domain/EgresadosPorCohorteRepository';

export class FiltroCohorteInvalidoError extends Error {}

export interface EntradaPorCohorte {
  id_programa_educativo?: unknown;
  cohorte_ingreso?: unknown;
  cohorte_egreso?: unknown;
  page?: unknown;
  limit?: unknown;
}

const COHORTE = /^\d{3}$/; // año (2 dígitos) + cuatrimestre, ej. 213
const LIMITE_MAXIMO = 100;

function texto(valor: unknown): string | undefined {
  const v = Array.isArray(valor) ? valor[0] : valor;
  if (v === undefined || v === null) return undefined;
  const limpio = String(v).trim();
  return limpio === '' ? undefined : limpio;
}

function enteroPositivo(valor: string | undefined, nombre: string, porDefecto?: number): number {
  if (valor === undefined) {
    if (porDefecto !== undefined) return porDefecto;
    throw new FiltroCohorteInvalidoError(`El parámetro ${nombre} es obligatorio.`);
  }
  if (!/^\d+$/.test(valor) || Number(valor) < 1) {
    throw new FiltroCohorteInvalidoError(`El parámetro ${nombre} debe ser un número entero mayor que 0.`);
  }
  return Number(valor);
}

export class BuscarEgresadosPorCohorte {
  constructor(private repositorio: EgresadosPorCohorteRepository) {}

  async execute(entrada: EntradaPorCohorte) {
    const id_programa_educativo = enteroPositivo(texto(entrada.id_programa_educativo), 'id_programa_educativo');

    const cohorte_ingreso = texto(entrada.cohorte_ingreso);
    const cohorte_egreso = texto(entrada.cohorte_egreso);

    if (!cohorte_ingreso && !cohorte_egreso) {
      throw new FiltroCohorteInvalidoError('Indica cohorte_ingreso, cohorte_egreso o ambas.');
    }
    if (cohorte_ingreso && !COHORTE.test(cohorte_ingreso)) {
      throw new FiltroCohorteInvalidoError('cohorte_ingreso debe tener 3 dígitos (ej. 213).');
    }
    if (cohorte_egreso && !COHORTE.test(cohorte_egreso)) {
      throw new FiltroCohorteInvalidoError('cohorte_egreso debe tener 3 dígitos (ej. 243).');
    }

    const page = enteroPositivo(texto(entrada.page), 'page', 1);
    const limit = Math.min(enteroPositivo(texto(entrada.limit), 'limit', 20), LIMITE_MAXIMO);

    const { rows, total } = await this.repositorio.buscar({
      id_programa_educativo,
      cohorte_ingreso,
      cohorte_egreso,
      limit,
      offset: (page - 1) * limit,
    });

    return { data: rows, total, page, limit };
  }
}
