import apiClient from "./client";
import { CommentResponse } from "../types";

export const createComment = async (
    postId: number,
    content: string,
): Promise<CommentResponse> => {
    const response = await apiClient.post(`/api/posts/${postId}/comments`, {
        content,
    });
    return response.data;
};

export const getComments = async (
    postId: number,
): Promise<CommentResponse[]> => {
    const response = await apiClient.get(`/api/posts/${postId}/comments`);
    return response.data;
};

export const deleteComment = async (commentId: number): Promise<void> => {
    await apiClient.delete(`/api/comments/${commentId}`);
};

export const getUserReplies = async (
    username: string,
): Promise<CommentResponse[]> => {
    const response = await apiClient.get(`/api/users/${username}/replies`);
    return response.data;
};
