import apiClient from "./client";
import { UserProfile, UserUpdate } from "../types";

export const getCurrentUser = async (): Promise<UserProfile> => {
    const response = await apiClient.get("/api/users/me");
    return response.data;
};

export const getUserByUsername = async (
    username: string,
): Promise<UserProfile> => {
    const response = await apiClient.get(`/api/users/${username}`);
    return response.data;
};

export const updateCurrentUser = async (
    userData: UserUpdate,
): Promise<UserProfile> => {
    const response = await apiClient.patch("/api/users/me", userData);
    return response.data;
};

export const uploadAvatar = async (file: File): Promise<UserProfile> => {
    const formData = new FormData();
    formData.append("file", file);
    const response = await apiClient.post("/api/users/me/avatar", formData, {
        headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
};
