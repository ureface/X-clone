import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { getPost } from "../api/posts";
import { PostResponse } from "../types";
import { PostCard } from "../components/post/PostCard";
import { CommentSection } from "../components/post/CommentSection";
import { Loading } from "../components/common/Loading";

export const PostDetail: React.FC = () => {
    const { postId } = useParams<{ postId: string }>();
    const [post, setPost] = useState<PostResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchPost = async () => {
            try {
                const data = await getPost(Number(postId));
                setPost(data);
            } catch (err: any) {
                setError(err.response?.data?.detail || "Post not found");
            } finally {
                setLoading(false);
            }
        };
        fetchPost();
    }, [postId]);

    if (loading) return <Loading />;
    if (error || !post)
        return <div style={{ padding: "20px", color: "#f4212e" }}>{error}</div>;

    return (
        <div
            style={{
                maxWidth: "600px",
                margin: "0 auto",
                borderLeft: "1px solid #2f3336",
                borderRight: "1px solid #2f3336",
                minHeight: "100vh",
            }}
        >
            <div style={{ padding: "16px", borderBottom: "1px solid #2f3336" }}>
                <h2 style={{ color: "#e7e9ea", margin: 0 }}>Post</h2>
            </div>
            <PostCard post={post} />
            <CommentSection postId={post.id} />
        </div>
    );
};
