import * as yup from "yup";

/** Field paths → first error message (for forms). */
export function collectErrors(schema: yup.Schema, value: unknown) {
  try {
    schema.validateSync(value, { abortEarly: false, stripUnknown: true });
    return {} as Record<string, string>;
  } catch (error) {
    if (!(error instanceof yup.ValidationError)) throw error;
    const map: Record<string, string> = {};
    const items = error.inner.length > 0 ? error.inner : [error];
    for (const item of items) {
      const key = item.path && item.path.length > 0 ? item.path : "_form";
      if (!map[key]) map[key] = item.message;
    }
    return map;
  }
}

export function firstValidationMessage(
  error: yup.ValidationError,
  fields: Record<string, string>,
) {
  return fields._form ?? error.errors[0] ?? Object.values(fields)[0] ?? "Invalid request data.";
}

export function firstClientError(errors: Record<string, string>) {
  return errors._form ?? Object.values(errors)[0] ?? "";
}