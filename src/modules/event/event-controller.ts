import type { Request, Response } from "express";
import { ResolveError } from "../../shared/utils/resolveError.js";
import service from "./event-service.js";

class EventController {
  create = async (req: Request, res: Response) => {
    try {
      const body = req.body;
      const event = await service.create(body);

      return res.status(201).json({ message: "Evento criado com sucesso!", data: event });
    } catch (error: any) {
      ResolveError.resolve(error);
    }
  };

  list = async (req: Request, res: Response) => {
    try {
      const events = await service.list();

      return res.status(200).json({ message: "Busca por eventos concluída.", data: events });
    } catch (error: any) {
      ResolveError.resolve(error);
    }
  };
}

export default new EventController();
