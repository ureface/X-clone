import React, { useState, useEffect } from "react";
import { getUserFollowing } from "../../api/follows";
import { createChat } from "../../api/chats";
import { useAuth } from "../../hooks/useAuth";
import { UserResponse } from "../../types";
import "./NewChatModal.css";

interface NewChatModalProps {
    onClose: () => void;
    onChatCreated: () => void;
}

export const NewChatModal: React.FC<NewChatModalProps> = ({
    onClose,
    onChatCreated,
}) => {
    const { user } = useAuth();
    const [following, setFollowing] = useState<UserResponse[]>([]);
    const [selected, setSelected] = useState<UserResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);

    useEffect(() => {
        const fetchFollowing = async () => {
            if (!user) return;
            try {
                const data = await getUserFollowing(user.username);
                setFollowing(data.following);
            } catch (err) {
                console.error("Failed to fetch following", err);
            } finally {
                setLoading(false);
            }
        };
        fetchFollowing();
    }, [user]);

    const toggleUser = (u: UserResponse) => {
        setSelected((prev) =>
            prev.find((s) => s.id === u.id)
                ? prev.filter((s) => s.id !== u.id)
                : [...prev, u],
        );
    };

    const handleCreate = async () => {
        if (selected.length === 0) return;
        setCreating(true);
        try {
            await createChat(selected.map((u) => u.id));
            onChatCreated();
            onClose();
        } catch (err: any) {
            alert(err.response?.data?.detail || "Failed to create chat");
        } finally {
            setCreating(false);
        }
    };

    const isSelected = (u: UserResponse) =>
        !!selected.find((s) => s.id === u.id);

    return (
        <div className="modal-backdrop" onClick={onClose}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <button className="modal-close" onClick={onClose}>
                        ✕
                    </button>
                    <h2>New message</h2>
                    <button
                        className="modal-create-btn"
                        onClick={handleCreate}
                        disabled={selected.length === 0 || creating}
                    >
                        {creating ? "..." : "Next"}
                    </button>
                </div>

                {selected.length > 0 && (
                    <div className="modal-selected-tags">
                        {selected.map((u) => (
                            <span
                                key={u.id}
                                className="modal-tag"
                                onClick={() => toggleUser(u)}
                            >
                                {u.full_name || u.username} ✕
                            </span>
                        ))}
                    </div>
                )}

                <div className="modal-results">
                    {loading && <p className="modal-hint">Loading...</p>}
                    {!loading && following.length === 0 && (
                        <p className="modal-hint">
                            You're not following anyone yet
                        </p>
                    )}
                    {following.map((u) => (
                        <div
                            key={u.id}
                            className={`modal-user ${isSelected(u) ? "modal-user--selected" : ""}`}
                            onClick={() => toggleUser(u)}
                        >
                            <div className="modal-user__avatar">
                                {u.profile_image_url ? (
                                    <img
                                        src={u.profile_image_url}
                                        alt={u.username}
                                    />
                                ) : (
                                    <span>
                                        {(u.full_name ||
                                            u.username)[0].toUpperCase()}
                                    </span>
                                )}
                            </div>
                            <div className="modal-user__info">
                                <span className="modal-user__name">
                                    {u.full_name || u.username}
                                </span>
                                <span className="modal-user__username">
                                    @{u.username}
                                </span>
                            </div>
                            {isSelected(u) && (
                                <span className="modal-user__check">✓</span>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
