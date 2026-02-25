import apiClient from "./client";
import { PostResponse } from "../types";

export const likePost = async (
    postId: number,
): Promise<{ message: string }> => {
    const response = await apiClient.post(`/api/posts/${postId}/like`);
    return response.data;
};

export const unlikePost = async (postId: number): Promise<void> => {
    await apiClient.delete(`/api/posts/${postId}/like`);
};

export const getUserLikes = async (
    username: string,
): Promise<PostResponse[]> => {
    const response = await apiClient.get(`/api/users/${username}/likes`);
    return response.data;
};
