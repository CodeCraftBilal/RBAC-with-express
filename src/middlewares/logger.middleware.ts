import type { Request, Response, NextFunction } from "express";
import chalk from "chalk";

export const logger = (req: Request, res: Response, next: NextFunction) => {
  const start = performance.now();

  const methodColors: Record<string, (text: string) => string> = {
      GET: chalk.green,
      POST: chalk.blue,
      PUT: chalk.yellow,
      PATCH: chalk.magenta,
      DELETE: chalk.red,
    };

    const method =
      methodColors[req.method]?.(req.method) ?? chalk.white(req.method);

  console.log(
    `${chalk.bold.blue("➡ ")} ${method} ${chalk.white(
      req.originalUrl
    )} ${chalk.gray(req.ip)}`
    )
  res.on("finish", () => {
    const duration = (performance.now() - start).toFixed(2);

    const methodColors: Record<string, (text: string) => string> = {
      GET: chalk.green,
      POST: chalk.blue,
      PUT: chalk.yellow,
      PATCH: chalk.magenta,
      DELETE: chalk.red,
    };

    const method =
      methodColors[req.method]?.(req.method) ?? chalk.white(req.method);

    const status =
      res.statusCode >= 500
        ? chalk.red(res.statusCode)
        : res.statusCode >= 400
          ? chalk.yellow(res.statusCode)
          : res.statusCode >= 300
            ? chalk.cyan(res.statusCode)
            : chalk.green(res.statusCode);

    console.log(`${method} ${chalk.white(req.originalUrl)} ${status} ${chalk.cyan(`${duration} ms`)} ${chalk.gray(req.ip)}
`);
  });

  next();
};
