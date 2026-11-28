import { Request, Response, NextFunction } from "express";

export function validateBody(schema: any) {
  return (req: Request, res: Response, next: NextFunction) => {
    const body = req.body;
    const result = schema.safeParse(body);

    if (result.success) {
      next();
    } else {
      return res
        .status(422)
        .json({ errors: result.error.format ? result.error.format() : result.error });
    }
  };
}
