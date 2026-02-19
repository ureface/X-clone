import React, { useState, useEffect } from "react";
import { getBookmarks } from "../api/bookmarks";
import { PostResponse } from "../types";
import { PostList } from "../components/post/PostList";
import "./Feed.css";

export const Bookmarks: React.FC = () => {
    const [posts, setPosts] = useState<PostResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchBookmarks = async () => {
        setLoading(true);
        try {
            const data = await getBookmarks();
            setPosts(data);
            setError("");
        } catch (err: any) {
            setError(err.response?.data?.detail || "Failed to load bookmarks");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookmarks();
    }, []);

    return (
        <div className="feed-container">
            <div className="feed-header">
                <h2>Bookmarks</h2>
            </div>

            <PostList
                posts={posts}
                loading={loading}
                error={error}
                onPostDelete={fetchBookmarks}
                onLikeToggle={fetchBookmarks}
                onBookmarkToggle={fetchBookmarks}
            />
        </div>
    );
};
