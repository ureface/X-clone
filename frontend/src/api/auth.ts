import apiClient from "./client";
import { Token, LoginRequest, UserCreate, UserResponse } from "../types";

export const register = async (userData: UserCreate): Promise<UserResponse> => {
    const response = await apiClient.post("/api/auth/register", userData);
    return response.data;
};

export const login = async (credentials: LoginRequest): Promise<Token> => {
    const response = await apiClient.post("/api/auth/login", credentials);
    return response.data;
};
