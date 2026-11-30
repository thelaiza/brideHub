import type { NextFunction, Request, Response } from "express";

function resolveLogLevel(statusCode: number): "error" | "warn" | "info" {
  if (statusCode >= 500) {
    return "error";
  }
  if (statusCode >= 400) {
    return "warn";
  }
  return "info";
}

export function httpLogger(req: Request, res: Response, next: NextFunction) {
  if (req.originalUrl.startsWith("/metrics")) {
    return next();
  }

  const start = process.hrtime.bigint();

  res.on("finish", () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1_000_000;
    const level = resolveLogLevel(res.statusCode);

    const logEntry = {
      timestamp: new Date().toISOString(),
      level,
      method: req.method,
      path: req.originalUrl,
      statusCode: res.statusCode,
      durationMs: Number(durationMs.toFixed(2)),
    };

    if (res.statusCode >= 500) {
      console.error(JSON.stringify(logEntry));
    } else {
      console.log(JSON.stringify(logEntry));
    }
  });

  next();
}