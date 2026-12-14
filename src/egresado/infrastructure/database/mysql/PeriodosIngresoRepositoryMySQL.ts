import { MysqlConnection } from '../../../../core/db/mysl/connection';
import { PeriodosIngresoRepository } from '../../../application/usecase/GetPeriodosIngreso';

export class PeriodosIngresoRepositoryMySQL implements PeriodosIngresoRepository {
  async listarPorPrograma(id_programa_educativo: number): Promise<string[]> {
    // La cohorte de ingreso son los 3 primeros dígitos de la matrícula (ej. 233310 -> 233).
    const [rows]: any = await MysqlConnection.execute(
      `SELECT DISTINCT LEFT(matricula, 3) AS ingreso
       FROM egresado
       WHERE id_programa_educativo = ?
         AND matricula REGEXP '^[0-9]{3}'
       ORDER BY ingreso DESC`,
      [id_programa_educativo]
    );
    return rows.map((r: any) => String(r.ingreso));
  }
}
