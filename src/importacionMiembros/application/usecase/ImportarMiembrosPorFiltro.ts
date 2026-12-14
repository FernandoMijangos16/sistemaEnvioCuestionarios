import { ImportacionMiembrosService } from '../../domain/port/ImportacionMiembrosService';

type FiltrosImportacion = {
  id_programa_educativo?: number;
  id_periodo_egreso?: number;
  cohorte?: number;
  prefijo_matricula?: string;
  busqueda?: string;
};

const conValor = (v: unknown) => v !== undefined && v !== null && String(v).trim() !== '';

export class ImportarMiembrosPorFiltro {
  constructor(private importacionService: ImportacionMiembrosService) {}

  async execute(idGrupo: number, filtros: FiltrosImportacion) {
    // Un grupo se arma por periodo de egreso (cohorte / id_periodo_egreso) o de ingreso
    // (prefijo_matricula, 3 dígitos). Sin periodo se importaban todos los egresados.
    const porEgreso = conValor(filtros?.cohorte) || conValor(filtros?.id_periodo_egreso);
    const porIngreso = conValor(filtros?.prefijo_matricula);
    if (!porEgreso && !porIngreso) {
      throw Object.assign(new Error('Indica un periodo de ingreso o de egreso para importar egresados.'), { status: 400 });
    }
    if (porIngreso && !/^\d{3}$/.test(String(filtros.prefijo_matricula).trim())) {
      throw Object.assign(new Error('El periodo de ingreso debe tener 3 dígitos (ej. 213).'), { status: 400 });
    }
    return this.importacionService.importarMiembrosPorFiltro(idGrupo, filtros);
  }
}
