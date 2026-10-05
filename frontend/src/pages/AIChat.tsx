import React, { useState, useEffect, useRef } from "react";
import {
    startAIChat,
    getAIMessages,
    sendAIMessage,
    editAIMessage,
    retryAIMessage,
    AIChatResponse,
    AIMessageResponse,
} from "../api/aiChat";
import { Loading } from "../components/common/Loading";
import "./AIChat.css";

const SUGGESTIONS = [
    "Help me write a post about my day",
    "Give me five ideas for a post",
    "Explain a topic like I'm five",
];

const errorText = (err: any, fallback: string): string => {
    const detail = err?.response?.data?.detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail)) return detail.map((d: any) => d.msg).join(", ");
    return fallback;
};

const parseDate = (iso: string): Date => {
    const hasZone = /(Z|[+-]\d{2}:?\d{2})$/.test(iso);
    return new Date(hasZone ? iso : iso + "Z");
};

const formatTime = (iso: string): string => {
    const d = parseDate(iso);
    if (isNaN(d.getTime())) return "";
    return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
};

export const AIChat: React.FC = () => {
    const [chat, setChat] = useState<AIChatResponse | null>(null);
    const [messages, setMessages] = useState<AIMessageResponse[]>([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editValue, setEditValue] = useState("");
    const [retryingId, setRetryingId] = useState<number | null>(null);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, sending, retryingId]);

    useEffect(() => {
        let active = true;
        (async () => {
            try {
                const aiChat = await startAIChat();
                const history = await getAIMessages(aiChat.id);
                if (!active) return;
                setChat(aiChat);
                setMessages(history);
            } catch (err) {
                if (active) setError(errorText(err, "Couldn't load your AI chat."));
            } finally {
                if (active) setLoading(false);
            }
        })();
        return () => {
            active = false;
        };
    }, []);

    const ensureChat = async (): Promise<AIChatResponse | null> => {
        if (chat) return chat;
        try {
            const aiChat = await startAIChat();
            setChat(aiChat);
            return aiChat;
        } catch (err) {
            setError(errorText(err, "Couldn't reach the AI chat."));
            return null;
        }
    };

    const syncMessages = async (chatId: number) => {
        try {
            setMessages(await getAIMessages(chatId));
        } catch {
        }
    };

    const autoGrow = () => {
        const el = textareaRef.current;
        if (!el) return;
        el.style.height = "auto";
        el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
    };

    const handleSend = async (e?: React.FormEvent) => {
        e?.preventDefault();
        const content = input.trim();
        if (!content || sending) return;

        setSending(true);
        setError("");

        const activeChat = await ensureChat();
        if (!activeChat) {
            setSending(false);
            return;
        }

        setInput("");
        if (textareaRef.current) textareaRef.current.style.height = "auto";

        const pending: AIMessageResponse = {
            id: -Date.now(),
            ai_chat_id: activeChat.id,
            content,
            is_from_ai: false,
            created_at: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, pending]);

        try {
            await sendAIMessage(activeChat.id, content);
        } catch (err) {
            setError(
                errorText(
                    err,
                    "The AI didn't respond. Use Retry on your message to try again.",
                ),
            );
        } finally {
            await syncMessages(activeChat.id);
            setSending(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleSuggestion = (text: string) => {
        setInput(text);
        textareaRef.current?.focus();
    };

    const startEdit = (message: AIMessageResponse) => {
        setEditingId(message.id);
        setEditValue(message.content);
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditValue("");
    };

    const saveEdit = async (messageId: number) => {
        const content = editValue.trim();
        if (!content || !chat) return;

        try {
            const updated = await editAIMessage(chat.id, messageId, content);
            setMessages((prev) =>
                prev.map((m) => (m.id === messageId ? updated : m)),
            );
        } catch (err) {
            setError(errorText(err, "Couldn't save that edit."));
        } finally {
            cancelEdit();
        }
    };

    const handleRetry = async (userMessageId: number) => {
        if (!chat || retryingId !== null || sending) return;
        setRetryingId(userMessageId);
        setError("");

        try {
            await retryAIMessage(chat.id, userMessageId);
        } catch (err) {
            setError(errorText(err, "Couldn't get a new reply."));
        } finally {
            await syncMessages(chat.id);
            setRetryingId(null);
        }
    };

    if (loading) return <Loading />;

    return (
        <div className="ai-chat-container">
            <div className="ai-chat-header">
                <div className="ai-chat-header__avatar">✨</div>
                <div className="ai-chat-header__info">
                    <span className="ai-chat-header__name">AI Assistant</span>
                    <span className="ai-chat-header__status">
                        <span className="ai-chat-header__status-dot" />
                        Online
                    </span>
                </div>
            </div>

            <div className="ai-chat-messages">
                {messages.length === 0 ? (
                    <div className="ai-chat-empty">
                        <div className="ai-chat-empty__badge">✨</div>
                        <h3>Ask me anything</h3>
                        <p>
                            I can help you draft posts, brainstorm ideas, or talk
                            something through.
                        </p>
                        <div className="ai-chat-suggestions">
                            {SUGGESTIONS.map((s) => (
                                <button
                                    key={s}
                                    type="button"
                                    className="ai-chat-suggestion"
                                    onClick={() => handleSuggestion(s)}
                                >
                                    {s}
                                </button>
                            ))}
                        </div>
                    </div>
                ) : (
                    messages.map((message) => {
                        const isOwn = !message.is_from_ai;
                        const isPending = message.id < 0;
                        const isEditing = editingId === message.id;

                        return (
                            <div
                                key={message.id}
                                className={`ai-message-row ${isOwn ? "ai-message-row--own" : "ai-message-row--ai"}`}
                            >
                                {!isOwn && (
                                    <div className="ai-message-row__avatar">✨</div>
                                )}

                                <div className="ai-message-row__body">
                                    {isEditing ? (
                                        <div className="ai-message-edit-form">
                                            <textarea
                                                value={editValue}
                                                onChange={(e) =>
                                                    setEditValue(e.target.value)
                                                }
                                                autoFocus
                                                rows={2}
                                            />
                                            <div className="ai-message-edit-actions">
                                                <button
                                                    type="button"
                                                    className="ai-message-edit-cancel"
                                                    onClick={cancelEdit}
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    type="button"
                                                    className="ai-message-edit-save"
                                                    onClick={() => saveEdit(message.id)}
                                                    disabled={!editValue.trim()}
                                                >
                                                    Save
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="ai-message-bubble">
                                                {message.content}
                                            </div>
                                            <div className="ai-message-meta">
                                                <span className="ai-message-time">
                                                    {isPending
                                                        ? "Sending…"
                                                        : formatTime(message.created_at)}
                                                </span>
                                                {isOwn && !isPending && (
                                                    <div className="ai-message-actions">
                                                        <button
                                                            type="button"
                                                            className="ai-message-action"
                                                            onClick={() =>
                                                                startEdit(message)
                                                            }
                                                        >
                                                            Edit
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="ai-message-action"
                                                            onClick={() =>
                                                                handleRetry(message.id)
                                                            }
                                                            disabled={
                                                                retryingId !== null ||
                                                                sending
                                                            }
                                                        >
                                                            {retryingId === message.id
                                                                ? "Retrying…"
                                                                : "Retry"}
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        );
                    })
                )}

                {(sending || retryingId !== null) && (
                    <div className="ai-message-row ai-message-row--ai">
                        <div className="ai-message-row__avatar">✨</div>
                        <div className="ai-message-row__body">
                            <div className="ai-message-bubble">
                                <div className="ai-thinking">
                                    <span />
                                    <span />
                                    <span />
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {error && (
                <div className="ai-chat-error">
                    <span>{error}</span>
                    <button type="button" onClick={() => setError("")}>
                        Dismiss
                    </button>
                </div>
            )}

            <form className="ai-chat-input" onSubmit={handleSend}>
                <textarea
                    ref={textareaRef}
                    value={input}
                    onChange={(e) => {
                        setInput(e.target.value);
                        autoGrow();
                    }}
                    onKeyDown={handleKeyDown}
                    placeholder="Message the AI…"
                    rows={1}
                />
                <button
                    type="submit"
                    className="ai-chat-send"
                    disabled={!input.trim() || sending}
                    aria-label="Send"
                >
                    ➤
                </button>
            </form>
        </div>
    );
};
