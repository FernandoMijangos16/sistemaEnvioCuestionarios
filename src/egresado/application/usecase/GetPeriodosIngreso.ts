export interface PeriodosIngresoRepository {
  // Prefijos de 3 dígitos (cohorte de ingreso) de las matrículas de un programa.
  listarPorPrograma(id_programa_educativo: number): Promise<string[]>;
}

export class PeriodoIngresoInvalidoError extends Error {}

export interface PeriodoIngreso {
  value: number;
  label: string;
}

export class GetPeriodosIngreso {
  constructor(private repositorio: PeriodosIngresoRepository) {}

  async execute(idPrograma: unknown): Promise<PeriodoIngreso[]> {
    const crudo = Array.isArray(idPrograma) ? idPrograma[0] : idPrograma;
    const texto = crudo === undefined || crudo === null ? '' : String(crudo).trim();
    if (texto === '') {
      throw new PeriodoIngresoInvalidoError('El parámetro id_programa_educativo es obligatorio.');
    }
    if (!/^\d+$/.test(texto) || Number(texto) < 1) {
      throw new PeriodoIngresoInvalidoError('El parámetro id_programa_educativo debe ser un número entero mayor que 0.');
    }

    const prefijos = await this.repositorio.listarPorPrograma(Number(texto));
    return prefijos
      // Año (2 dígitos) + cuatrimestre 1-3; descarta matrículas mal capturadas como 238.
      .filter((p) => /^\d{2}[123]$/.test(p))
      .sort((a, b) => Number(b) - Number(a))
      .map((p) => ({ value: Number(p), label: p }));
  }
}
