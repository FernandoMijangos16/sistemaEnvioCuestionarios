import { Request, Response, NextFunction } from 'express';
import { GetPeriodosIngreso, PeriodoIngresoInvalidoError } from '../../../application/usecase/GetPeriodosIngreso';

export const getPeriodosIngresoController = (getPeriodosIngreso: GetPeriodosIngreso) =>
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const periodos = await getPeriodosIngreso.execute(req.query.id_programa_educativo);
      res.status(200).json({ data: periodos });
    } catch (error) {
      if (error instanceof PeriodoIngresoInvalidoError) {
        res.status(400).json({
          error: { status: '400', title: 'Bad Request', detail: error.message },
        });
        return;
      }
      next(error);
    }
  };
