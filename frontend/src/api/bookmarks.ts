import apiClient from "./client";
import { PostResponse } from "../types";

export const bookmarkPost = async (
    postId: number,
): Promise<{ message: string }> => {
    const response = await apiClient.post(`/api/posts/${postId}/bookmark`);
    return response.data;
};

export const unbookmarkPost = async (postId: number): Promise<void> => {
    await apiClient.delete(`/api/posts/${postId}/bookmark`);
};

export const getBookmarks = async (
    skip: number = 0,
    limit: number = 20,
): Promise<PostResponse[]> => {
    const response = await apiClient.get("/api/bookmarks", {
        params: { skip, limit },
    });
    return response.data;
};
