import { apiRequest } from "@/lib/api-client";
import {
  profileResponseSchema,
  type ProfileFormData,
  type ProfileResponse,
} from "./schemas";

export async function fetchUserProfile(): Promise<ProfileResponse> {
  const res = await apiRequest("/users/profile", {
    method: "GET",
    schema: profileResponseSchema,
  });
  return res.data;
}

export async function updateUserProfile(
  payload: ProfileFormData,
): Promise<ProfileResponse> {
  const res = await apiRequest("/users/profile", {
    method: "PUT",
    body: payload,
    schema: profileResponseSchema,
  });
  return res.data;
}
