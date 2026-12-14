import { PlatinumAPI } from './external/PlatinumAPI';
import { SyncEgresadosFromPlatinum } from '../application/usecase/SyncEgresadosFromPlatinum';
import { ActualizarPeriodosEgresados } from '../application/usecase/ActualizarPeriodosEgresados';
import { EgresadoRepositoryMySQL } from './database/mysql/EgresadoRepositoryMYSQL';
import { UpdateEgresadoPerfil } from '../application/usecase/UpdateEgresadoPerfil';
import { UpdatePerfilCompleto } from '../application/usecase/UpdatePerfilCompleto';
import { UpdatePerfilCompletoAdmin } from '../application/usecase/UpdatePerfilCompletoAdmin';
import { UpdateEstadoEgresado } from '../application/usecase/UpdateEstadoEgresado';
import { PeriodoRepositoryMySQL } from './database/mysql/PeriodoRepositoryMYSQL';
import { ProgramaEducativoRepositoryMySQL } from './database/mysql/ProgramaEducativoRepositoryMYSQL';
import { GetProgramasEducativos } from '../application/usecase/GetProgramasEducativos';
import { GetCohortesDisponibles } from '../application/usecase/GetCohortesDisponibles';
import { GetPeriodosIngreso } from '../application/usecase/GetPeriodosIngreso';
import { PeriodosIngresoRepositoryMySQL } from './database/mysql/PeriodosIngresoRepositoryMySQL';
import { GetEgresadoWithAchievements } from '../application/usecase/GetEgresadoWithAchievements';
import { GetAllEgresadosWithAchievements } from '../application/usecase/GetAllEgresadosWithAchievements';
import { fileDependencies } from '../../files/infrastructure/dependencies';

const egresadoRepo = new EgresadoRepositoryMySQL();
const periodoRepo = new PeriodoRepositoryMySQL();
const programaRepo = new ProgramaEducativoRepositoryMySQL();

const platinumAPI = new PlatinumAPI();

const BATCH_SIZE = parseInt(process.env.EGRESADOS_BATCH_SIZE || '50');

export const dependencies = {
  syncEgresadosFromPlatinum: new SyncEgresadosFromPlatinum(
    platinumAPI,
    egresadoRepo,
    periodoRepo,
    programaRepo,
    BATCH_SIZE
  ),
  actualizarPeriodosEgresados: new ActualizarPeriodosEgresados(
    platinumAPI,
    egresadoRepo,
    periodoRepo,
    BATCH_SIZE
  ),
  getProgramasEducativos: new GetProgramasEducativos(programaRepo),
  getCohortesDisponibles: new GetCohortesDisponibles(periodoRepo),
  getPeriodosIngreso: new GetPeriodosIngreso(new PeriodosIngresoRepositoryMySQL()),
  egresadoRepository: egresadoRepo,
  periodoRepository: periodoRepo,
  programaEducativoRepository: programaRepo,
  updateEgresadoPerfil: new UpdateEgresadoPerfil(egresadoRepo),
  updatePerfilCompleto: new UpdatePerfilCompleto(egresadoRepo),
  updatePerfilCompletoAdmin: new UpdatePerfilCompletoAdmin(egresadoRepo),
  uploadFile: fileDependencies.uploadFile,
  updateEstadoEgresado: new UpdateEstadoEgresado(egresadoRepo),
  getEgresadoWithAchievements: new GetEgresadoWithAchievements(
    egresadoRepo,
    programaRepo
  ),
  getAllEgresadosWithAchievements: new GetAllEgresadosWithAchievements(
    egresadoRepo,
    programaRepo
  )
};

export const egresadoRepository = egresadoRepo;