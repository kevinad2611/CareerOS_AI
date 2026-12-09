import { apiRequest } from "@/lib/api-client";
import {
  forgotPasswordResponseSchema,
  loginResponseSchema,
  logoutResponseSchema,
  registerResponseSchema,
  resetPasswordResponseSchema,
  verifyEmailResponseSchema,
  type ForgotPasswordInput,
  type LoginFormInput,
  type RegisterFormInput,
} from "./schemas";

export async function registerUser(input: RegisterFormInput) {
  const res = await apiRequest("/auth/register", {
    method: "POST",
    body: input,
    schema: registerResponseSchema,
    skipAuthRefresh: true,
  });
  return res.data;
}

export async function loginUser(input: LoginFormInput) {
  const res = await apiRequest("/auth/login", {
    method: "POST",
    body: input,
    schema: loginResponseSchema,
    skipAuthRefresh: true,
  });
  return res.data;
}

export async function logoutUser() {
  const res = await apiRequest("/auth/logout", {
    method: "POST",
    body: {},
    schema: logoutResponseSchema,
    skipAuthRefresh: true,
  });
  return res.data;
}

export async function verifyEmailRequest(input: {
  email: string;
  token?: string;
  action: "verify" | "resend";
}) {
  const res = await apiRequest("/auth/verify-email", {
    method: "POST",
    body: input,
    schema: verifyEmailResponseSchema,
    skipAuthRefresh: true,
  });
  return res.data;
}

export async function forgotPasswordRequest(input: ForgotPasswordInput) {
  const res = await apiRequest("/auth/forgot-password", {
    method: "POST",
    body: input,
    schema: forgotPasswordResponseSchema,
    skipAuthRefresh: true,
  });
  return res.data;
}

export async function resetPasswordRequest(input: {
  access_token: string;
  new_password: string;
}) {
  const res = await apiRequest("/auth/reset-password", {
    method: "POST",
    body: input,
    schema: resetPasswordResponseSchema,
    skipAuthRefresh: true,
  });
  return res.data;
}
