import React, { useState, useEffect } from "react";
import { CommentResponse } from "../../types";
import { getComments, createComment, deleteComment } from "../../api/comments";
import { useAuth } from "../../hooks/useAuth";
import { formatDate } from "../../utils/formatDate";
import { Link } from "react-router-dom";

interface CommentSectionProps {
    postId: number;
}

export const CommentSection: React.FC<CommentSectionProps> = ({ postId }) => {
    const { user } = useAuth();
    const [comments, setComments] = useState<CommentResponse[]>([]);
    const [content, setContent] = useState("");
    const [loading, setLoading] = useState(false);

    const fetchComments = async () => {
        const data = await getComments(postId);
        setComments(data);
    };

    useEffect(() => {
        fetchComments();
    }, [postId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!content.trim()) return;
        setLoading(true);
        try {
            await createComment(postId, content);
            setContent("");
            fetchComments();
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (commentId: number) => {
        await deleteComment(commentId);
        fetchComments();
    };

    return (
        <div style={{ padding: "12px 16px", borderTop: "1px solid #2f3336" }}>
            {user && (
                <form
                    onSubmit={handleSubmit}
                    style={{
                        display: "flex",
                        gap: "8px",
                        marginBottom: "12px",
                    }}
                >
                    <input
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="Write a comment..."
                        maxLength={1000}
                        style={{
                            flex: 1,
                            padding: "8px 12px",
                            borderRadius: "20px",
                            border: "1px solid #2f3336",
                            background: "transparent",
                            color: "#e7e9ea",
                            fontSize: "14px",
                        }}
                    />
                    <button
                        type="submit"
                        disabled={loading || !content.trim()}
                        style={{
                            padding: "8px 16px",
                            borderRadius: "20px",
                            border: "none",
                            background: "#1d9bf0",
                            color: "white",
                            cursor: "pointer",
                            fontWeight: 600,
                            fontSize: "14px",
                        }}
                    >
                        {loading ? "..." : "Reply"}
                    </button>
                </form>
            )}

            {comments.map((comment) => (
                <div
                    key={comment.id}
                    style={{
                        padding: "8px 0",
                        borderBottom: "1px solid #2f3336",
                    }}
                >
                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                        }}
                    >
                        <span
                            style={{
                                fontWeight: 700,
                                color: "#e7e9ea",
                                fontSize: "14px",
                            }}
                        >
                            <Link
                                to={`/profile/${comment.author.username}`}
                                style={{
                                    fontWeight: 700,
                                    color: "#e7e9ea",
                                    fontSize: "14px",
                                    textDecoration: "none",
                                }}
                            >
                                {comment.author.full_name ||
                                    comment.author.username}
                            </Link>
                        </span>
                        <div
                            style={{
                                display: "flex",
                                gap: "8px",
                                alignItems: "center",
                            }}
                        >
                            <span
                                style={{ color: "#71767b", fontSize: "12px" }}
                            >
                                {formatDate(comment.created_at)}
                            </span>
                            {user?.id === comment.author_id && (
                                <button
                                    onClick={() => handleDelete(comment.id)}
                                    style={{
                                        background: "none",
                                        border: "none",
                                        cursor: "pointer",
                                        fontSize: "14px",
                                    }}
                                >
                                    🗑️
                                </button>
                            )}
                        </div>
                    </div>
                    <p
                        style={{
                            color: "#e7e9ea",
                            fontSize: "14px",
                            margin: "4px 0 0 0",
                        }}
                    >
                        {comment.content}
                    </p>
                </div>
            ))}
        </div>
    );
};
