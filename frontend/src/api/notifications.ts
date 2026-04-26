import apiClient from "./client";

export interface NotificationResponse {
    id: number;
    type: "like" | "follow" | "comment" | "retweet";
    author_id: number;
    user_id: number;
    post_id: number | null;
    is_read: boolean;
    created_at: string;
    actor: {
        id: number;
        username: string;
        full_name: string | null;
        profile_image_url?: string | null;
    };
}

export const getNotifications = async (
    limit: number = 20,
    cursor_time?: string,
    cursor_id?: number,
): Promise<NotificationResponse[]> => {
    const params: Record<string, any> = { limit };
    if (cursor_time) params.cursor_time = cursor_time;
    if (cursor_id) params.cursor_id = cursor_id;
    const response = await apiClient.get("/api/notifications/", { params });
    return response.data;
};

export const getUnreadCount = async (): Promise<number> => {
    const response = await apiClient.get("/api/notifications/unread-count");
    return response.data;
};

export const markAsRead = async (
    notificationId: number,
): Promise<NotificationResponse> => {
    const response = await apiClient.patch(
        `/api/notifications/${notificationId}/read`,
    );
    return response.data;
};

export const markAllAsRead = async (): Promise<number> => {
    const response = await apiClient.patch("/api/notifications/read-all");
    return response.data;
};
