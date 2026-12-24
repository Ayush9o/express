
import api from "../lib/api";

export async function forgotPassword(email: string) {
  const response = await api.post("/users/forgot-password", {
    email,
  });

  return response.data;
}

export async function resetPassword(
  token: string,
  newPassword: string,
) {
  const response = await api.post("/users/reset-password", {
    token,
    newPassword,
  });

  return response.data;
}
