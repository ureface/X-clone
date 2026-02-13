import React, { useState } from "react";
import { createPost } from "../../api/posts";
import { Button } from "../common/Button";
import "./CreatePost.css";

interface CreatePostProps {
    onPostCreated?: () => void;
}

export const CreatePost: React.FC<CreatePostProps> = ({ onPostCreated }) => {
    const [content, setContent] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!content.trim()) {
            setError("Post content cannot be empty");
            return;
        }

        if (content.length > 280) {
            setError("Post must be 280 characters or less");
            return;
        }

        setLoading(true);
        setError("");

        try {
            await createPost({ content });
            setContent("");
            onPostCreated?.();
        } catch (err: any) {
            setError(err.response?.data?.detail || "Failed to create post");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="create-post">
            <form onSubmit={handleSubmit}>
                <textarea
                    className="post-textarea"
                    placeholder="What's happening?"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    maxLength={280}
                    rows={3}
                />

                <div className="post-footer">
                    <span className="char-count">{content.length}/280</span>
                    <Button
                        type="submit"
                        loading={loading}
                        disabled={!content.trim()}
                    >
                        Post
                    </Button>
                </div>

                {error && <p className="error-message">{error}</p>}
            </form>
        </div>
    );
};
