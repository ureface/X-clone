import apiClient from "./client";
import { FollowResponse, FollowersResponse, FollowingResponse } from "../types";

export const followUser = async (username: string): Promise<FollowResponse> => {
    const response = await apiClient.post(`/api/follows/${username}`);
    return response.data;
};

export const unfollowUser = async (username: string): Promise<void> => {
    await apiClient.delete(`/api/follows/${username}`);
};

export const getUserFollowers = async (
    username: string,
): Promise<FollowersResponse> => {
    const response = await apiClient.get(`/api/follows/${username}/followers`);
    return response.data;
};

export const getUserFollowing = async (
    username: string,
): Promise<FollowingResponse> => {
    const response = await apiClient.get(`/api/follows/${username}/following`);
    return response.data;
};
