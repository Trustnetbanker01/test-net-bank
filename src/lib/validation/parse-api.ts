import { NextResponse } from "next/server";
import * as yup from "yup";
import { collectErrors, firstValidationMessage } from "@/lib/validation/collect-errors";

export type ParsedBody<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; fields: Record<string, string> };

export function validateBody<T extends yup.AnyObjectSchema>(
  schema: T,
  value: unknown,
): ParsedBody<yup.InferType<T>> {
  try {
    const data = schema.validateSync(value, { abortEarly: false, stripUnknown: true }) as yup.InferType<T>;
    return { ok: true, data };
  } catch (e) {
    if (e instanceof yup.ValidationError) {
      const fields = collectErrors(schema, value);
      return { ok: false, error: firstValidationMessage(e, fields), fields };
    }
    throw e;
  }
}

export async function parseJsonBody<T extends yup.AnyObjectSchema>(
  schema: T,
  request: Request,
): Promise<ParsedBody<yup.InferType<T>>> {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return {
      ok: false,
      error: "Invalid JSON body.",
      fields: { _form: "Invalid JSON body." },
    };
  }
  return validateBody(schema, json);
}

export function badRequest(
  parsed: Extract<ParsedBody<unknown>, { ok: false }>,
  fallback?: string,
) {
  return NextResponse.json(
    { error: parsed.error || fallback || "Invalid request data." },
    { status: 400 },
  );
}