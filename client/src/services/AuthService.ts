import { clearBearerToken, post } from "./ApiService";

export const logout = async () => {
  try {
    const response = await post(`api/auth/logout`);
    return response.status;
  } catch (e: any) {
    return e.response?.status || 500;
  } finally {
    clearBearerToken();
  }
}
