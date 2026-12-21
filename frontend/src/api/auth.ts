import apiClient from "./client";
import { Token, LoginRequest, UserCreate, UserResponse } from "../types";

export const verifyEmail = async (
    email: string,
    code: string,
): Promise<{ message: string }> => {
    const response = await apiClient.post("/api/auth/verify-email", { email, code });
    return response.data;
};

export const resendCode = async (email: string): Promise<{ message: string }> => {
    const response = await apiClient.post("/api/auth/resend-code", { email });
    return response.data;
};

export const register = async (userData: UserCreate): Promise<UserResponse> => {
    const response = await apiClient.post("/api/auth/register", userData);
    return response.data;
};

export const confirmEmailChange = async (token: string) => {
    const response = await apiClient.get("/api/auth/reset-email/confirm", {
        params: { token },
    });
    return response.data;
};

export const login = async (credentials: LoginRequest): Promise<Token> => {
    const response = await apiClient.post("/api/auth/login", credentials);
    return response.data;
};

export const forgotPassword = async (email: string): Promise<{ message: string }> => {
    const response = await apiClient.post("/api/auth/forgot-password", { email });
    return response.data;
}
