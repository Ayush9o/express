import { Request, Response } from "express";
import { buildHealthReport } from "../service/health.service";

export function getHealth(req: Request, res: Response) {
  const healthReport = buildHealthReport();
  res.status(200).json({
    success: true,
    data: healthReport,
  });
}
