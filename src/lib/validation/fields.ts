import * as yup from "yup";
import { isMoneyCode } from "@/lib/currencies";

export const trimmedString = () =>
  yup.string().transform((v) => (typeof v === "string" ? v.trim() : v));

export const optionalTrimmedString = () =>
  yup
    .string()
    .optional()
    .transform((v) => {
      if (v == null) return undefined;
      const s = String(v).trim();
      return s.length > 0 ? s : undefined;
    });

export const emailField = () =>
  trimmedString()
    .email("Enter a valid email.")
    .required("Enter your email.");

export const passwordMin8 = () =>
  yup.string().min(8, "Password must be at least 8 characters.");

export const coercedPositiveNumber = () =>
  yup
    .number()
    .transform((_, originalValue) => {
      if (originalValue === "" || originalValue == null) return undefined;
      const n = Number(originalValue);
      return Number.isFinite(n) ? n : Number.NaN;
    })
    .typeError("Enter a valid number.")
    .positive("Amount must be greater than zero.");

export const coercedNonNegativeNumber = () =>
  yup
    .number()
    .transform((_, originalValue) => {
      if (originalValue === "" || originalValue == null) return undefined;
      const n = Number(originalValue);
      return Number.isFinite(n) ? n : Number.NaN;
    })
    .typeError("Enter a valid number.")
    .min(0, "Amount must be zero or more.");

export const moneyCodeField = () =>
  trimmedString()
    .length(3, "Choose a currency.")
    .test("money", "Invalid currency.", (v) => Boolean(v && isMoneyCode(v.toUpperCase())));

export const transferStatusField = () =>
  yup.mixed<"SUCCESSFUL" | "PENDING" | "FAILED">().oneOf(["SUCCESSFUL", "PENDING", "FAILED"]);