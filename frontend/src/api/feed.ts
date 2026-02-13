import apiClient from "./client";
import { PostResponse } from "../types";

export const getFeed = async (
    skip: number = 0,
    limit: number = 20,
): Promise<PostResponse[]> => {
    const response = await apiClient.get("/api/feed/", {
        params: { skip, limit },
    });
    return response.data;
};

export const retweetPost = async (postId: number): Promise<PostResponse> => {
    const response = await apiClient.post(`/api/posts/${postId}/retweet`);
    return response.data;
};
