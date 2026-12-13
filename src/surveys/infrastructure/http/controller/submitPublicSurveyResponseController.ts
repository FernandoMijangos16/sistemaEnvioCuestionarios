import { Request, Response, NextFunction } from 'express';
import { SubmitPublicSurveyResponseUseCase } from '../../../application/usecase/SubmitPublicSurveyResponseUseCase';

export const submitPublicSurveyResponseController = (submitResponse: SubmitPublicSurveyResponseUseCase) =>
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const uuid = String(req.params.uuid || '').trim();
      const respuestas_json = req.body?.respuestas_json;

      if (!uuid) {
        res.status(400).json({ error: { status: '400', title: 'Bad Request', detail: 'UUID requerido' } });
        return;
      }

      if (!respuestas_json) {
        res.status(400).json({ error: { status: '400', title: 'Bad Request', detail: 'Respuestas requeridas' } });
        return;
      }

      const result = await submitResponse.execute(uuid, respuestas_json);
      res.status(201).json({
        data: {
          id_respuesta: result.id_respuesta,
          mensaje: result.mensaje
        }
      });
    } catch (error: any) {
      if (error.message === 'Acceso no encontrado') {
        res.status(404).json({ error: { status: '404', title: 'Not Found', detail: 'Encuesta no encontrada' } });
        return;
      }
      if (error.message === 'Acceso revocado') {
        res.status(403).json({ error: { status: '403', title: 'Forbidden', detail: 'Acceso revocado' } });
        return;
      }
      // doble clic: las dos peticiones pasan el chequeo y la segunda choca con uk_egresado_encuesta
      if (error.message.includes('ya respondió') || error.code === 'ER_DUP_ENTRY') {
        // endpoint público: no exponer el texto de MariaDB (ids e índice)
        const detail = error.code === 'ER_DUP_ENTRY' ? 'Ya respondiste esta encuesta' : error.message;
        res.status(409).json({ error: { status: '409', title: 'Conflict', detail } });
        return;
      }
      next(error);
    }
  };
