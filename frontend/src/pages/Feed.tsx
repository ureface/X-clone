import React, { useState, useEffect } from "react";
import { getFeed } from "../api/feed";
import { PostResponse } from "../types";
import { CreatePost } from "../components/post/CreatePost";
import { PostList } from "../components/post/PostList";
import "./Feed.css";

export const Feed: React.FC = () => {
    const [posts, setPosts] = useState<PostResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchFeed = async () => {
        setLoading(true);
        try {
            const data = await getFeed();
            setPosts(data);
            setError("");
        } catch (err: any) {
            setError(err.response?.data?.detail || "Failed to load feed");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFeed();
    }, []);

    return (
        <div className="feed-container">
            <div className="feed-header">
                <h2>Home</h2>
            </div>

            <CreatePost onPostCreated={fetchFeed} />

            <PostList
                posts={posts}
                loading={loading}
                error={error}
                onPostDelete={fetchFeed}
                onLikeToggle={fetchFeed}
            />
        </div>
    );
};
