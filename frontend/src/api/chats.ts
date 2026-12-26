import apiClient from "./client";

export interface ChatMemberResponse {
    chat_id: number;
    user_id: number;
    is_admin: boolean;
    user: {
        id: number;
        username: string;
        full_name: string | null;
        profile_image_url?: string | null;
    };
}

export interface MessageResponse {
    id: number;
    chat_id: number;
    content: string;
    author_id: number;
    author: {
        id: number;
        username: string;
        full_name: string | null;
        profile_image_url?: string | null;
    };
    created_at: string;
}

export interface ChatResponse {
    id: number;
    created_at: string;
    messages: MessageResponse[];
    members: ChatMemberResponse[];
}

export const createChat = async (user_ids: number[]): Promise<ChatResponse> => {
    const response = await apiClient.post("/api/chats/", { user_ids });
    return response.data;
};

export const findOrCreateDM = async (userId: number): Promise<ChatResponse> => {
    const response = await apiClient.post(`/api/chats/dm/${userId}`);
    return response.data;
};

export const getChats = async (): Promise<ChatResponse[]> => {
    const response = await apiClient.get("/api/chats/");
    return response.data;
};

export const getChat = async (chatId: number): Promise<ChatResponse> => {
    const response = await apiClient.get(`/api/chats/${chatId}`);
    return response.data;
};

export const deleteChat = async (chatId: number): Promise<void> => {
    await apiClient.delete(`/api/chats/${chatId}`);
};

export const getMessages = async (
    chatId: number,
): Promise<MessageResponse[]> => {
    const response = await apiClient.get(`/api/messages/${chatId}/messages`);
    return response.data;
};

export const deleteMessage = async (
    chatId: number,
    messageId: number,
): Promise<void> => {
    await apiClient.delete(`/api/messages/${chatId}/${messageId}`);
};

export const leaveChat = async (chatId: number, userId: number): Promise<void> => {
    await apiClient.delete(`/api/${chatId}/members/${userId}`);
};
