import { SurveyRepository } from '../../domain/port/surveyRepository';

export class DeleteSurvey {
  constructor(private repository: SurveyRepository) {}

  /** null = la encuesta no existe (antes respondía 204 como si la hubiera borrado) */
  async execute(id: number): Promise<'deleted' | 'deactivated' | null> {
    if (!(await this.repository.findById(id))) return null;
    return this.repository.delete(id);
  }
}
