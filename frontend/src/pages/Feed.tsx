import React, { useState, useEffect, useRef, useCallback } from "react";
import { getFeed } from "../api/feed";
import { PostResponse } from "../types";
import { CreatePost } from "../components/post/CreatePost";
import { PostList } from "../components/post/PostList";
import "./Feed.css";

const LIMIT = 20;

export const Feed: React.FC = () => {
    const [posts, setPosts] = useState<PostResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [hasMore, setHasMore] = useState(true);

    const skipRef = useRef(0);
    const containerRef = useRef<HTMLDivElement>(null);
    const sentinelRef = useRef<HTMLDivElement>(null);

    const prevScrollHeightRef = useRef(0);

    const fetchFeed = async (reset = false) => {
        if (reset) {
            skipRef.current = 0;
            prevScrollHeightRef.current = 0;
        }

        const currentSkip = skipRef.current;
        setLoading(true);

        try {
            const data = await getFeed(currentSkip, LIMIT);

            if (containerRef.current && !reset) {
                prevScrollHeightRef.current = containerRef.current.scrollHeight;
            }

            setPosts((prev) => (reset ? data : [...prev, ...data]));

            skipRef.current = currentSkip + LIMIT;
            setHasMore(data.length === LIMIT);
            setError("");
        } catch (err: any) {
            setError(err.response?.data?.detail || "Failed to load feed");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (containerRef.current && prevScrollHeightRef.current > 0) {
            const newScrollHeight = containerRef.current.scrollHeight;
            const scrollDiff = newScrollHeight - prevScrollHeightRef.current;

            containerRef.current.scrollTop += scrollDiff;
            prevScrollHeightRef.current = 0;
        }
    }, [posts]);

    useEffect(() => {
        fetchFeed(true);
    }, []);

    const handleObserver = useCallback(
        (entries: IntersectionObserverEntry[]) => {
            if (entries[0].isIntersecting && hasMore && !loading) {
                fetchFeed();
            }
        },
        [hasMore, loading],
    );

    useEffect(() => {
        const observer = new IntersectionObserver(handleObserver, {
            threshold: 0.1,
            rootMargin: "200px",
        });

        if (sentinelRef.current) observer.observe(sentinelRef.current);

        return () => observer.disconnect();
    }, [handleObserver]);

    const refreshPost = useCallback(async () => {
        try {
            const data = await getFeed(0, skipRef.current);
            setPosts(data);
        } catch {}
    }, []);

    return (
        <div ref={containerRef} className="feed-container">
            <div className="feed-header">
                <h2>Home</h2>
            </div>

            <CreatePost onPostCreated={() => fetchFeed(true)} />

            <PostList
                posts={posts}
                loading={loading}
                error={error}
                onPostDelete={() => fetchFeed(true)}
                onLikeToggle={refreshPost}
            />

            <div ref={sentinelRef} style={{ height: 1 }} />

            {!hasMore && !loading && (
                <p
                    style={{
                        textAlign: "center",
                        color: "#71767b",
                        padding: "20px",
                    }}
                >
                    You're all caught up!
                </p>
            )}
        </div>
    );
};
