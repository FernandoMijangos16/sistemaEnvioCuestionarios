import { MysqlConnection } from '../../../core/db/mysl/connection';
import {
  EgresadosPorCohorteRepository,
  FiltrosPorCohorte,
} from '../../domain/EgresadosPorCohorteRepository';

export class EgresadosPorCohorteRepositoryMySQL implements EgresadosPorCohorteRepository {
  async buscar(filtros: FiltrosPorCohorte): Promise<{ rows: any[]; total: number }> {
    // Cohorte de ingreso: los 3 primeros dígitos de la matrícula (ej. 233310 -> 233).
    // Cohorte de egreso: solo periodo_graduado.cohorte (sin comparar contra ids).
    let where = ' WHERE e.id_programa_educativo = ?';
    const params: any[] = [filtros.id_programa_educativo];

    if (filtros.cohorte_ingreso) {
      where += ' AND LEFT(e.matricula, 3) = ?';
      params.push(filtros.cohorte_ingreso);
    }
    if (filtros.cohorte_egreso) {
      where += ' AND p.cohorte = ?';
      params.push(filtros.cohorte_egreso);
    }

    const from = `
      FROM egresado e
      LEFT JOIN periodo_graduado p ON e.id_periodo = p.id_periodo
      LEFT JOIN programa_educativo pe ON e.id_programa_educativo = pe.id_programa_educativo`;

    const [conteo]: any = await MysqlConnection.execute(
      `SELECT COUNT(*) AS total ${from} ${where}`,
      params
    );

    // limit y offset ya vienen validados como enteros en el caso de uso;
    // se escriben directo porque mysql2 falla con LIMIT ? en sentencias preparadas.
    const [rows]: any = await MysqlConnection.execute(
      `SELECT e.*, p.cohorte AS cohorte_egreso, LEFT(e.matricula, 3) AS cohorte_ingreso,
              pe.nombre AS programa_educativo
       ${from} ${where}
       ORDER BY e.primer_apellido, e.segundo_apellido, e.nombre, e.id_egresado
       LIMIT ${Number(filtros.limit)} OFFSET ${Number(filtros.offset)}`,
      params
    );

    return { rows, total: Number(conteo[0]?.total ?? 0) };
  }
}
