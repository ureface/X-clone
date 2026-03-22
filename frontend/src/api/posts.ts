import apiClient from "./client";
import { PostCreate, PostResponse } from "../types";

export const createPost = async (
    postData: PostCreate,
    imageFiles?: File[],
): Promise<PostResponse> => {
    const formData = new FormData();
    formData.append("content", postData.content);
    if (imageFiles) {
        imageFiles.forEach((file) => formData.append("file", file));
    }
    const response = await apiClient.post("/api/posts/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
};

export const getPost = async (postId: number): Promise<PostResponse> => {
    const response = await apiClient.get(`/api/posts/${postId}`);
    return response.data;
};

export const getUserPosts = async (
    username: string,
    skip: number = 0,
    limit: number = 20,
): Promise<PostResponse[]> => {
    const response = await apiClient.get(`/api/posts/user/${username}`, {
        params: { skip, limit },
    });
    return response.data;
};

export const retweetPost = async (
    postId: number,
): Promise<{ message: string; retweet_id: number }> => {
    const response = await apiClient.post(`/api/posts/${postId}/retweet`);
    return response.data;
};

export const unretweetPost = async (postId: number): Promise<void> => {
    await apiClient.delete(`/api/posts/${postId}/retweet`);
};

export const deletePost = async (postId: number): Promise<void> => {
    await apiClient.delete(`/api/posts/${postId}`);
};

export const getUserRetweets = async (
    username: string,
    skip: number = 0,
    limit: number = 20,
): Promise<PostResponse[]> => {
    const response = await apiClient.get(`/api/users/${username}/retweets`, {
        params: { skip, limit },
    });
    return response.data;
};
