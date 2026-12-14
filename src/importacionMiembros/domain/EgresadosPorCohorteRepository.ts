export interface FiltrosPorCohorte {
  id_programa_educativo: number;
  cohorte_ingreso?: string;
  cohorte_egreso?: string;
  limit: number;
  offset: number;
}

export interface EgresadosPorCohorteRepository {
  buscar(filtros: FiltrosPorCohorte): Promise<{ rows: any[]; total: number }>;
}
