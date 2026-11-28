import type * as yup from "yup";
import { collectErrors, firstClientError } from "@/lib/validation/collect-errors";

export function recordFromFormData(fd: FormData) {
  const out: Record<string, unknown> = {};
  fd.forEach((value, key) => {
    out[key] = typeof value === "string" ? value : value;
  });
  return out;
}

export function validateForm<T extends yup.AnyObjectSchema>(
  schema: T,
  value: unknown,
):
  | { ok: true; data: yup.InferType<T> }
  | { ok: false; error: string; fields: Record<string, string> } {
  const fields = collectErrors(schema, value);
  if (Object.keys(fields).length > 0) {
    return { ok: false, error: firstClientError(fields), fields };
  }
  const data = schema.validateSync(value, { stripUnknown: true }) as yup.InferType<T>;
  return { ok: true, data };
}