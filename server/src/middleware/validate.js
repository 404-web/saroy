import { ZodError } from 'zod';
import { HttpError } from '../utils/httpError.js';

// validate(schema, 'body' | 'query' | 'params') → replaces req[source] with parsed data.
export const validate = (schema, source = 'body') => (req, _res, next) => {
  try {
    const parsed = schema.parse(req[source] ?? {});
    if (source === 'query') req.validQuery = parsed;
    else req[source] = parsed;
    next();
  } catch (err) {
    if (err instanceof ZodError) {
      const fields = {};
      for (const issue of err.issues) fields[issue.path.join('.') || '_'] = issue.message;
      const first = err.issues[0]?.message || "Ma'lumotlar noto'g'ri";
      return next(new HttpError(400, first, 'VALIDATION', fields));
    }
    next(err);
  }
};
