import apiClient from "./client";

const CHATS = "/api/ai-chats";
const MESSAGES = "/api/ai-messages";

export interface AIMessageResponse {
    id: number;
    ai_chat_id: number;
    content: string;
    is_from_ai: boolean;
    created_at: string;
}

export interface AIChatResponse {
    id: number;
    user_id: number;
    created_at: string;
    messages: AIMessageResponse[];
}

export const startAIChat = async (): Promise<AIChatResponse> => {
    const response = await apiClient.post(`${CHATS}/`);
    return response.data;
};

export const getAIChat = async (aiChatId: number): Promise<AIChatResponse> => {
    const response = await apiClient.get(`${CHATS}/${aiChatId}`);
    return response.data;
};

export const deleteAIChat = async (aiChatId: number): Promise<void> => {
    await apiClient.delete(`${CHATS}/${aiChatId}`);
};

export const getAIMessages = async (
    aiChatId: number,
): Promise<AIMessageResponse[]> => {
    const response = await apiClient.get(`${MESSAGES}/${aiChatId}/messages`);
    return response.data;
};

export const sendAIMessage = async (
    aiChatId: number,
    content: string,
): Promise<AIMessageResponse> => {
    const response = await apiClient.post(`${MESSAGES}/${aiChatId}`, {
        content,
    });
    return response.data;
};

export const editAIMessage = async (
    aiChatId: number,
    messageId: number,
    content: string,
): Promise<AIMessageResponse> => {
    const response = await apiClient.patch(
        `${MESSAGES}/${aiChatId}/messages/${messageId}`,
        { content },
    );
    return response.data;
};

export const retryAIMessage = async (
    aiChatId: number,
    messageId: number,
): Promise<AIMessageResponse> => {
    const response = await apiClient.post(
        `${MESSAGES}/${aiChatId}/messages/${messageId}/retry`,
    );
    return response.data;
};
