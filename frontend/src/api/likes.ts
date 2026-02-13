import apiClient from "./client";

export const likePost = async (
    postId: number,
): Promise<{ message: string }> => {
    const response = await apiClient.post(`/api/posts/${postId}/like`);
    return response.data;
};

export const unlikePost = async (postId: number): Promise<void> => {
    await apiClient.delete(`/api/posts/${postId}/like`);
};
