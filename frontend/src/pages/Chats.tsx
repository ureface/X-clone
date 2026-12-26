import React, { useState, useEffect, useRef, useCallback } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import {
    getChats,
    getMessages,
    leaveChat,
    deleteChat,
    deleteMessage,
    ChatResponse,
    MessageResponse,
} from "../api/chats";
import { NewChatModal } from "../components/chat/NewChatModal";
import { Loading } from "../components/common/Loading";
import "./Chats.css";

const formatTime = (iso: string) => {
    try {
        const d = new Date(iso);
        if (isNaN(d.getTime())) return "";
        const now = new Date();
        const diff = now.getTime() - d.getTime();
        const mins = Math.floor(diff / 60000);
        if (mins < 1) return "now";
        if (mins < 60) return `${mins}m`;
        const hrs = Math.floor(mins / 60);
        if (hrs < 24) return `${hrs}h`;
        return d.toLocaleDateString();
    } catch {
        return "";
    }
};

export const Chats: React.FC = () => {
    const { user } = useAuth();
    const location = useLocation();
    const [chats, setChats] = useState<ChatResponse[]>([]);
    const [activeChat, setActiveChat] = useState<ChatResponse | null>(null);
    const [messages, setMessages] = useState<MessageResponse[]>([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(true);
    const [showMembers, setShowMembers] = useState(false);
    const [showNewChat, setShowNewChat] = useState(false);
    const [openMenuId, setOpenMenuId] = useState<number | null>(null);
    const [replyTo, setReplyTo] = useState<MessageResponse | null>(null);
    const wsRef = useRef<WebSocket | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        const handleClickOutside = () => setOpenMenuId(null);
        document.addEventListener("mousedown", handleClickOutside);
        return () =>
            document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const fetchChats = async () => {
        try {
            const data = await getChats();
            setChats(data);
            return data;
        } catch (err) {
            console.error("Failed to fetch chats", err);
            return [];
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const init = async () => {
            const data = await fetchChats();
            const state = location.state as { openChatId?: number } | null;
            if (state?.openChatId) {
                const target = data.find((c) => c.id === state.openChatId);
                if (target) openChat(target);
            }
        };
        init();
    }, []);

    const connectWebSocket = useCallback((chat: ChatResponse) => {
        if (wsRef.current) wsRef.current.close();
        const token = localStorage.getItem("access_token");
        if (!token) return;

        const ws = new WebSocket(
            `ws://localhost:8000/api/messages/${chat.id}/ws?token=${token}`,
        );

        ws.onmessage = async () => {
            try {
                const msgs = await getMessages(chat.id);
                setMessages(msgs);
            } catch {}
        };

        ws.onerror = (e) => console.error("WS error", e);
        wsRef.current = ws;
    }, []);

    const openChat = async (chat: ChatResponse) => {
        setActiveChat(chat);
        setShowMembers(false);
        setReplyTo(null);
        setOpenMenuId(null);
        try {
            const msgs = await getMessages(chat.id);
            setMessages(msgs);
        } catch {
            setMessages([]);
        }
        connectWebSocket(chat);
    };

    useEffect(() => {
        return () => {
            wsRef.current?.close();
        };
    }, []);

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        if (
            !input.trim() ||
            !wsRef.current ||
            wsRef.current.readyState !== WebSocket.OPEN
        )
            return;

        const content = replyTo
            ? `↩ ${replyTo.author.full_name || replyTo.author.username}: "${replyTo.content}"\n${input.trim()}`
            : input.trim();

        wsRef.current.send(content);
        setInput("");
        setReplyTo(null);
    };

    const handleLeaveChat = async () => {
        if (!activeChat || !user || !window.confirm("Leave this chat?")) return;
        try {
            await leaveChat(activeChat.id, user.id);
            wsRef.current?.close();
            setChats((prev) => prev.filter((c) => c.id !== activeChat.id));
            setActiveChat(null);
            setMessages([]);
            setShowMembers(false);
        } catch (err: any) {
            alert(err.response?.data?.detail || "Cannot leave this chat");
        }
    };

    const handleDeleteMessage = async (messageId: number) => {
        if (!activeChat) return;
        setOpenMenuId(null);
        try {
            await deleteMessage(activeChat.id, messageId);
            setMessages((prev) => prev.filter((m) => m.id !== messageId));
        } catch (err: any) {
            alert(err.response?.data?.detail || "Cannot delete this message");
        }
    };

    const handleCopy = (content: string) => {
        navigator.clipboard.writeText(content);
        setOpenMenuId(null);
    };

    const handleReply = (msg: MessageResponse) => {
        setReplyTo(msg);
        setOpenMenuId(null);
        inputRef.current?.focus();
    };

    const handleDeleteChat = async (chatId: number, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!window.confirm("Delete this conversation?")) return;
        try {
            await deleteChat(chatId);
            setChats((prev) => prev.filter((c) => c.id !== chatId));
            if (activeChat?.id === chatId) {
                setActiveChat(null);
                setMessages([]);
                wsRef.current?.close();
            }
        } catch (err: any) {
            alert(err.response?.data?.detail || "Cannot delete this chat");
        }
    };

    const getChatName = (chat: ChatResponse) => {
        const others = chat.members.filter(
            (m) => Number(m.user_id) !== Number(user?.id),
        );
        if (others.length === 0) return "Just you";
        if (others.length === 1)
            return others[0].user.full_name || `@${others[0].user.username}`;
        return others.map((m) => `@${m.user.username}`).join(", ");
    };

    const getChatAvatar = (chat: ChatResponse) => {
        const others = chat.members.filter(
            (m) => Number(m.user_id) !== Number(user?.id),
        );
        if (others.length === 1 && others[0].user.profile_image_url)
            return others[0].user.profile_image_url;
        return null;
    };

    const getChatInitial = (chat: ChatResponse) => {
        const others = chat.members.filter(
            (m) => Number(m.user_id) !== Number(user?.id),
        );
        if (others.length === 0) return "Y";
        return (others[0].user.full_name ||
            others[0].user.username)[0].toUpperCase();
    };

    const isAdmin =
        activeChat?.members.find((m) => Number(m.user_id) === Number(user?.id))
            ?.is_admin ?? false;

    if (loading) return <Loading />;

    return (
        <div className="chats-container">
            <div className="chats-sidebar">
                <div className="chats-sidebar-header">
                    <h2>Messages</h2>
                    <button
                        className="new-chat-btn"
                        onClick={() => setShowNewChat(true)}
                        title="New message"
                    >
                        ✏️
                    </button>
                </div>

                {chats.length === 0 ? (
                    <div className="chats-empty">
                        <p>No conversations yet</p>
                        <button
                            className="chats-empty-btn"
                            onClick={() => setShowNewChat(true)}
                        >
                            Start a conversation
                        </button>
                    </div>
                ) : (
                    chats.map((chat) => (
                        <div
                            key={chat.id}
                            className={`chat-item ${activeChat?.id === chat.id ? "chat-item--active" : ""}`}
                            onClick={() => openChat(chat)}
                        >
                            <div className="chat-item__avatar">
                                {getChatAvatar(chat) ? (
                                    <img
                                        src={getChatAvatar(chat)!}
                                        alt="avatar"
                                    />
                                ) : (
                                    <span>{getChatInitial(chat)}</span>
                                )}
                            </div>
                            <div className="chat-item__info">
                                <span className="chat-item__name">
                                    {getChatName(chat)}
                                </span>
                                <span className="chat-item__sub">
                                    {chat.members.length} members
                                </span>
                            </div>
                            <button
                                className="chat-item__delete"
                                onClick={(e) => handleDeleteChat(chat.id, e)}
                                title="Delete conversation"
                            >
                                🗑️
                            </button>
                        </div>
                    ))
                )}
            </div>

            <div className="chats-main">
                {!activeChat ? (
                    <div className="chats-placeholder">
                        <div className="chats-placeholder__icon">💬</div>
                        <h3>Your Messages</h3>
                        <p>Send private messages to people you follow</p>
                        <button
                            className="chats-empty-btn"
                            onClick={() => setShowNewChat(true)}
                        >
                            New Message
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="chats-header">
                            <div className="chats-header__left">
                                <div className="chats-header__avatar">
                                    {getChatAvatar(activeChat) ? (
                                        <img
                                            src={getChatAvatar(activeChat)!}
                                            alt="avatar"
                                        />
                                    ) : (
                                        <span>
                                            {getChatInitial(activeChat)}
                                        </span>
                                    )}
                                </div>
                                <div className="chats-header__info">
                                    <span className="chats-header__name">
                                        {getChatName(activeChat)}
                                    </span>
                                    <span className="chats-header__members">
                                        {activeChat.members.length} members
                                    </span>
                                </div>
                            </div>
                            <button
                                className="chats-members-btn"
                                onClick={() => setShowMembers(!showMembers)}
                                title="View members"
                            >
                                👥
                            </button>
                        </div>

                        <div className="chats-messages">
                            {messages.length === 0 ? (
                                <div className="chats-no-messages">
                                    No messages yet — say hello! 👋
                                </div>
                            ) : (
                                messages.map((msg, index) => {
                                    const isOwn =
                                        Number(msg.author_id) ===
                                        Number(user?.id);
                                    const prevMsg = messages[index - 1];
                                    const showHeader =
                                        !prevMsg ||
                                        Number(prevMsg.author_id) !==
                                            Number(msg.author_id);

                                    return (
                                        <div
                                            key={msg.id}
                                            className={`message ${isOwn ? "message--own" : ""}`}
                                        >
                                            {!isOwn && (
                                                <div
                                                    className="message__avatar"
                                                    style={{
                                                        visibility: showHeader
                                                            ? "visible"
                                                            : "hidden",
                                                    }}
                                                >
                                                    {msg.author
                                                        .profile_image_url ? (
                                                        <img
                                                            src={
                                                                msg.author
                                                                    .profile_image_url
                                                            }
                                                            alt={
                                                                msg.author
                                                                    .username
                                                            }
                                                        />
                                                    ) : (
                                                        <span>
                                                            {(msg.author
                                                                .full_name ||
                                                                msg.author
                                                                    .username)[0].toUpperCase()}
                                                        </span>
                                                    )}
                                                </div>
                                            )}
                                            <div className="message__body">
                                                {!isOwn && showHeader && (
                                                    <span className="message__author">
                                                        {msg.author.full_name ||
                                                            msg.author.username}
                                                    </span>
                                                )}
                                                <div className="message__row">
                                                    <div className="message__bubble">
                                                        <p>{msg.content}</p>
                                                    </div>
                                                    <div
                                                        className="message__menu-wrapper"
                                                        onMouseDown={(e) =>
                                                            e.stopPropagation()
                                                        }
                                                    >
                                                        <button
                                                            className="message__dots"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                setOpenMenuId(
                                                                    openMenuId ===
                                                                        msg.id
                                                                        ? null
                                                                        : msg.id,
                                                                );
                                                            }}
                                                        >
                                                            ···
                                                        </button>
                                                        {openMenuId ===
                                                            msg.id && (
                                                            <div
                                                                className={`message__dropdown ${isOwn ? "message__dropdown--own" : ""}`}
                                                            >
                                                                <button
                                                                    onClick={() =>
                                                                        handleReply(
                                                                            msg,
                                                                        )
                                                                    }
                                                                >
                                                                    ↩ Reply
                                                                </button>
                                                                <button
                                                                    onClick={() =>
                                                                        handleCopy(
                                                                            msg.content,
                                                                        )
                                                                    }
                                                                >
                                                                    ⎘ Copy
                                                                </button>
                                                                <button
                                                                    className="message__dropdown-danger"
                                                                    onClick={() =>
                                                                        handleDeleteMessage(
                                                                            msg.id,
                                                                        )
                                                                    }
                                                                >
                                                                    🗑 Delete
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                                <span className="message__time">
                                                    {formatTime(msg.created_at)}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {replyTo && (
                            <div className="chats-reply-bar">
                                <div className="chats-reply-bar__content">
                                    <span className="chats-reply-bar__name">
                                        ↩{" "}
                                        {replyTo.author.full_name ||
                                            replyTo.author.username}
                                    </span>
                                    <span className="chats-reply-bar__text">
                                        {replyTo.content.slice(0, 80)}
                                        {replyTo.content.length > 80
                                            ? "..."
                                            : ""}
                                    </span>
                                </div>
                                <button
                                    className="chats-reply-bar__close"
                                    onClick={() => setReplyTo(null)}
                                >
                                    ✕
                                </button>
                            </div>
                        )}

                        <form className="chats-input" onSubmit={handleSend}>
                            <input
                                ref={inputRef}
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Start a new message"
                                maxLength={500}
                            />
                            <button type="submit" disabled={!input.trim()}>
                                Send
                            </button>
                        </form>
                    </>
                )}
            </div>

            {showMembers && activeChat && (
                <div className="chats-members-panel">
                    <div className="chats-members-panel__header">
                        <h3>Members</h3>
                        <button onClick={() => setShowMembers(false)}>✕</button>
                    </div>
                    {activeChat.members.map((member) => (
                        <div key={member.user_id} className="member-item">
                            <div className="member-item__avatar">
                                {member.user.profile_image_url ? (
                                    <img
                                        src={member.user.profile_image_url}
                                        alt={member.user.username}
                                    />
                                ) : (
                                    <span>
                                        {(member.user.full_name ||
                                            member.user
                                                .username)[0].toUpperCase()}
                                    </span>
                                )}
                            </div>
                            <div className="member-item__info">
                                <span className="member-item__name">
                                    {member.user.full_name ||
                                        member.user.username}
                                </span>
                                <span className="member-item__username">
                                    @{member.user.username}
                                </span>
                            </div>
                            {member.is_admin && (
                                <span className="member-item__admin">
                                    Admin
                                </span>
                            )}
                        </div>
                    ))}
                    <button className="chats-leave-btn" onClick={handleLeaveChat}>
                        Leave chat
                    </button>
                </div>
            )}

            {showNewChat && (
                <NewChatModal
                    onClose={() => setShowNewChat(false)}
                    onChatCreated={async () => {
                        const data = await fetchChats();
                        if (data.length > 0) openChat(data[0]);
                    }}
                />
            )}
        </div>
    );
};
