import React, { useState, useRef } from "react";
import { createPost } from "../../api/posts";
import { Button } from "../common/Button";
import "./CreatePost.css";

interface CreatePostProps {
    onPostCreated?: () => void;
}

export const CreatePost: React.FC<CreatePostProps> = ({ onPostCreated }) => {
    const [content, setContent] = useState("");
    const [imageFiles, setImageFiles] = useState<File[]>([]);
    const [imagePreviews, setImagePreviews] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const fileInputRef = useRef<HTMLInputElement>(null);

    const ALLOWED_TYPES = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif",
    ];

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;

        const invalid = files.find((f) => !ALLOWED_TYPES.includes(f.type));
        if (invalid) {
            setError("Only JPG, PNG, WEBP, GIF allowed");
            return;
        }

        setImageFiles((prev) => [...prev, ...files]);
        setImagePreviews((prev) => [
            ...prev,
            ...files.map((f) => URL.createObjectURL(f)),
        ]);
        setError("");
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const handleRemoveImage = (index: number) => {
        setImageFiles((prev) => prev.filter((_, i) => i !== index));
        setImagePreviews((prev) => prev.filter((_, i) => i !== index));
    };

    const handleRemoveAll = () => {
        setImageFiles([]);
        setImagePreviews([]);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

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
            await createPost({ content }, imageFiles);
            setContent("");
            handleRemoveAll();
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

                {imagePreviews.length > 0 && (
                    <div className="image-preview-grid">
                        {imagePreviews.map((src, i) => (
                            <div key={i} className="image-preview-wrapper">
                                <img
                                    src={src}
                                    alt={`preview ${i + 1}`}
                                    className="image-preview"
                                />
                                <button
                                    type="button"
                                    className="image-remove-btn"
                                    onClick={() => handleRemoveImage(i)}
                                >
                                    ✕
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                <div className="post-footer">
                    <div className="post-footer-left">
                        <button
                            type="button"
                            className="image-upload-btn"
                            onClick={() => fileInputRef.current?.click()}
                            title="Add images"
                        >
                            🖼️
                        </button>
                        <input
                            ref={fileInputRef}
                            type="file"
                            multiple
                            accept=".jpg,.jpeg,.png,.webp,.gif"
                            style={{ display: "none" }}
                            onChange={handleImageChange}
                        />
                        <span className="char-count">{content.length}/280</span>
                    </div>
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
