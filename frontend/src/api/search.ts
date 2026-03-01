import apiClient from "./client";
import { UserResponse, PostResponse } from "../types";

export const searchUsers = async (q: string): Promise<UserResponse[]> => {
    const response = await apiClient.get("/api/users/search", {
        params: { q },
    });
    return response.data;
};

export const searchPosts = async (q: string): Promise<PostResponse[]> => {
    const response = await apiClient.get("/api/posts/search", {
        params: { q },
    });
    return response.data;
};
