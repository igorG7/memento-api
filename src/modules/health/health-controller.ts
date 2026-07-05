import type { Request, Response } from "express";
import service from "./health-service.js";
import { ResolveError } from "../../shared/utils/resolveError.js";

class HealthController {
  private readonly statusCodeMap = {
    ok: 200,
    degraded: 207,
    down: 503,
  };

  check = (req: Request, res: Response) => {
    return res.status(200).json({ status: "ok", timestamp: new Date() });
  };

  checkDetailed = async (req: Request, res: Response) => {
    try {
      const meta = await service.ready();

      const statusCode = this.statusCodeMap[meta.status];

      return res.status(statusCode).json(meta);
    } catch (error: any) {
      ResolveError.resolve(error);
      return;
    }
  };
}

export default new HealthController();
