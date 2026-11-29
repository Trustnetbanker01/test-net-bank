import * as yup from "yup";
import { CARD_BRANDS } from "@/lib/cards";
import { isMoneyCode } from "@/lib/currencies";
import {
  isStrongPassword,
  passwordRequiredMessage,
  strongPasswordMessage,
} from "@/lib/password-strength";
import {
  coercedNonNegativeNumber,
  coercedPositiveNumber,
  emailField,
  moneyCodeField,
  optionalTrimmedString,
  passwordMin8,
  transferStatusField,
  trimmedString,
} from "@/lib/validation/fields";

export const loginSchema = yup.object({
  identifier: trimmedString().required("Enter your email or username."),
  password: yup.string().required("Enter your password."),
});

export const registerSchema = yup.object({
  username: trimmedString().required("Choose a username.").min(3).max(32),
  email: emailField(),
  password: passwordMin8().required("Enter a password."),
  fullName: trimmedString().required("Enter your full name.").min(2).max(80),
  phone: optionalTrimmedString(),
  referralCode: optionalTrimmedString().transform((v) =>
    v ? String(v).trim().toUpperCase() : undefined,
  ),
});

export const forgotPasswordSchema = yup.object({
  email: emailField(),
});

/** Firebase email + password sign-in (trust bank desk). */
export const loginEmailSchema = yup.object({
  email: emailField(),
  password: passwordMin8().required("Enter your password."),
});

export const strongPasswordField = () =>
  yup
    .string()
    .required(passwordRequiredMessage)
    .test(
      "strong",
      strongPasswordMessage,
      (value) => !value || isStrongPassword(value),
    );

export const setPinFormSchema = yup.object({
  pin: yup
    .string()
    .required("PIN must be 4 digits.")
    .matches(/^\d{4}$/, "PIN must be 4 digits."),
  confirmPin: yup
    .string()
    .required("PIN entries do not match.")
    .test("match", "PIN entries do not match.", function (value) {
      if (!value) return true;
      return value === this.parent.pin;
    }),
});

export const changeEmailFormSchema = yup.object({
  nextEmail: emailField(),
  emailPassword: yup.string().required("Enter your current password."),
});

export const changePasswordFormSchema = yup.object({
  currentPassword: yup.string().required("Enter your current password."),
  nextPassword: strongPasswordField(),
  confirmPassword: yup
    .string()
    .required("Confirm your password.")
    .oneOf([yup.ref("nextPassword")], "Passwords do not match."),
});

export const referralDeskSchema = yup.object({
  company: trimmedString().required("Enter the company name.").min(2),
  email: emailField(),
});

export const resetPasswordActionSchema = yup.object({
  password: strongPasswordField(),
  confirm: yup
    .string()
    .required("Confirm your password.")
    .oneOf([yup.ref("password")], "Passwords do not match."),
});

const CONTACT_TOPICS = [
  "Accounts",
  "Cards",
  "Payments",
  "API",
  "Something else",
  "General",
  "Technical",
  "Account",
  "Transaction",
  "Security",
  "Other",
  "Sales",
] as const;

export const contactInquirySchema = yup
  .object({
    name: trimmedString().required("Enter your name.").min(2).max(80),
    email: emailField(),
    topic: trimmedString()
      .required()
      .oneOf([...CONTACT_TOPICS], "Choose a topic."),
    company: trimmedString().max(80).optional(),
    message: trimmedString().max(4000).optional(),
    referral: optionalTrimmedString().max(40),
  })
  .test("company", "Enter the company name.", (value) => {
    if (!value || value.topic !== "Sales") return true;
    return (value.company ?? "").trim().length >= 2;
  })
  .test("message", "Add a short message.", (value) => {
    if (!value || value.topic === "Sales") return true;
    return (value.message ?? "").trim().length >= 8;
  });

export const contactSupportFormSchema = yup.object({
  name: trimmedString().required("Enter your name.").min(2).max(80),
  email: emailField(),
  message: trimmedString().required("Add a short message.").min(8).max(4000),
});

export const contactSalesFormSchema = yup.object({
  name: trimmedString().required("Enter your name.").min(2).max(80),
  email: emailField(),
  company: trimmedString().required("Enter the company name.").min(2).max(80),
  message: trimmedString().max(4000).optional(),
});

export const resetPasswordPostSchema = yup.object({
  token: trimmedString().min(10).required(),
  password: passwordMin8().required(),
});

export const resetPasswordFormSchema = resetPasswordPostSchema.shape({
  confirm: yup
    .string()
    .required("Confirm your password.")
    .oneOf([yup.ref("password")], "Passwords do not match."),
});

export const verifyEmailSchema = yup.object({
  token: trimmedString().min(10).required(),
});

export const changePasswordSchema = yup.object({
  currentPassword: yup.string().required("Enter your current password."),
  newPassword: passwordMin8().required(),
});

export const changeEmailSchema = yup.object({
  newEmail: emailField(),
  password: yup.string().required("Enter your password to continue."),
});

export const transferSchema = yup.object({
  senderName: trimmedString().required().min(2),
  recipientName: trimmedString().required().min(2),
  recipientAccount: trimmedString().required().min(6),
  routingNumber: optionalTrimmedString(),
  bankName: trimmedString().required().min(2),
  swiftCode: optionalTrimmedString(),
  remark: optionalTrimmedString(),
  amount: coercedPositiveNumber().required(),
  currency: moneyCodeField().required(),
  status: transferStatusField().optional(),
});

export const transferFormSchema = transferSchema.omit(["status"] as const);

export const otpVerifySchema = yup.object({
  code: trimmedString()
    .required("Enter the 6-digit OTP from an admin.")
    .matches(/^\d{6}$/, "Enter the 6-digit OTP from an admin."),
});

export const addFundsSchema = yup.object({
  target: yup
    .mixed<"SERVICE" | "SIMULATED">()
    .oneOf(["SERVICE", "SIMULATED"])
    .required(),
  amount: coercedPositiveNumber().required(),
  method: optionalTrimmedString(),
});

export const accountBalanceSchema = yup.object({
  accountId: trimmedString().required(),
  balance: coercedNonNegativeNumber().required(),
});

export const accountCurrencySchema = yup.object({
  currency: trimmedString().length(3).required(),
});

export const profilePatchSchema = yup.object({
  fullName: trimmedString().min(2).optional(),
  phone: optionalTrimmedString(),
  profilePicUrl: yup
    .string()
    .optional()
    .test("url", "Enter a valid image URL.", (v) => {
      if (v == null || v === "") return true;
      try {
        const u = new URL(v);
        return u.protocol === "http:" || u.protocol === "https:";
      } catch {
        return false;
      }
    }),
});

export const profileFormSchema = yup.object({
  fullName: trimmedString().required("Enter your full name.").min(2).max(80),
  phone: optionalTrimmedString(),
  profilePicUrl: yup.string().optional(),
});

export const alertPrefsSchema = yup.object({
  transfers: yup.boolean().optional(),
  security: yup.boolean().optional(),
  statements: yup.boolean().optional(),
});

export const cardCreateSchema = yup.object({
  brand: yup
    .mixed<(typeof CARD_BRANDS)[number]>()
    .oneOf([...CARD_BRANDS])
    .required(),
  limitDaily: coercedPositiveNumber().max(5_000_000).optional(),
});

export const loanRequestSchema = yup.object({
  amount: coercedPositiveNumber().required(),
  purpose: trimmedString().required().min(3),
  tenure: yup
    .number()
    .transform((_, o) => {
      if (o === "" || o == null) return undefined;
      const n = Number(o);
      return Number.isFinite(n) ? Math.trunc(n) : Number.NaN;
    })
    .typeError("Enter a valid tenure.")
    .integer()
    .min(1)
    .max(60)
    .required(),
});

export const billPaySchema = yup.object({
  category: trimmedString().required(),
  provider: trimmedString().required(),
  reference: trimmedString().required().min(4),
  amount: coercedPositiveNumber().required(),
});

export const referralInviteSchema = yup.object({
  name: trimmedString().required().min(2).max(120),
  email: emailField(),
});

export const pushTokenSchema = yup.object({
  op: yup
    .mixed<"remember" | "forget">()
    .oneOf(["remember", "forget"])
    .required(),
  token: trimmedString().min(8).max(512).required(),
});

export const adminUserCreateSchema = yup.object({
  fullName: trimmedString().required().min(2).max(80),
  username: trimmedString().required().min(3).max(32),
  email: emailField(),
  password: passwordMin8().required(),
  phone: optionalTrimmedString().max(32),
  homeCurrency: optionalTrimmedString().max(8),
  serviceBalance: yup.number().min(0).optional(),
});

export const adminUserPatchSchema = yup.object({
  userId: trimmedString().required(),
  isActive: yup.boolean().optional(),
  role: yup
    .mixed<"CUSTOMER" | "ADMIN">()
    .oneOf(["CUSTOMER", "ADMIN"])
    .optional(),
  balance: yup.number().min(0).optional(),
});

export const adminTxPatchSchema = yup.object({
  id: trimmedString().required(),
  status: transferStatusField().required(),
});

export const adminLoanPatchSchema = yup.object({
  id: trimmedString().required(),
  status: yup
    .mixed<"APPROVED" | "REJECTED" | "DISBURSED">()
    .oneOf(["APPROVED", "REJECTED", "DISBURSED"])
    .required(),
});

export const adminNoticeSchema = yup.object({
  userIds: yup
    .mixed<string[] | "all">()
    .required()
    .test("userIds", "Choose recipients.", (value) => {
      if (value === "all") return true;
      return (
        Array.isArray(value) &&
        value.length > 0 &&
        value.every((id) => typeof id === "string" && id.trim().length > 0)
      );
    }),
  title: trimmedString().required().min(2).max(80),
  body: trimmedString().required().min(2).max(400),
});

export const adminUserCreateFormSchema = adminUserCreateSchema;
