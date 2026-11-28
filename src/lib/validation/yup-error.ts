import * as yup from "yup";

export function isYupValidationError(e: unknown): e is yup.ValidationError {
  return e instanceof yup.ValidationError;
}