import { Request, Response, NextFunction } from 'express';
import {
  BuscarEgresadosPorCohorte,
  FiltroCohorteInvalidoError,
} from '../../../application/usecase/BuscarEgresadosPorCohorte';

export const buscarEgresadosPorCohorteController = (buscarPorCohorte: BuscarEgresadosPorCohorte) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const resultado = await buscarPorCohorte.execute({
        id_programa_educativo: req.query.id_programa_educativo,
        cohorte_ingreso: req.query.cohorte_ingreso,
        cohorte_egreso: req.query.cohorte_egreso,
        page: req.query.page,
        limit: req.query.limit,
      });
      res.status(200).json({
        data: resultado.data,
        meta: {
          total: resultado.total,
          page: resultado.page,
          limit: resultado.limit,
        },
      });
    } catch (error) {
      if (error instanceof FiltroCohorteInvalidoError) {
        res.status(400).json({
          error: { status: '400', title: 'Bad Request', detail: error.message },
        });
        return;
      }
      next(error);
    }
  };
