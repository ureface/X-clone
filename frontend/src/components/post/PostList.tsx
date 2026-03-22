import React from "react";
import { PostResponse } from "../../types";
import { PostCard } from "./PostCard";
import { Loading } from "../common/Loading";
import { ErrorMessage } from "../common/ErrorMessage";

interface PostListProps {
    posts: PostResponse[];
    loading?: boolean;
    error?: string;
    onPostDelete?: () => void;
    onLikeToggle?: () => void;
    onBookmarkToggle?: () => void;
}

export const PostList: React.FC<PostListProps> = ({
    posts,
    loading,
    error,
    onPostDelete,
    onLikeToggle,
    onBookmarkToggle,
}) => {
    if (loading) return <Loading />;
    if (error) return <ErrorMessage message={error} />;
    if (posts.length === 0) {
        return (
            <div
                style={{
                    padding: "40px",
                    textAlign: "center",
                    color: "#71767b",
                }}
            >
                No posts yet
            </div>
        );
    }

    return (
        <div>
            {posts.map((post) => (
                <PostCard
                    key={`${post.id}-${post.is_liked}-${post.likes_count}`}
                    post={post}
                    onDelete={onPostDelete}
                    onLikeToggle={onLikeToggle}
                    onBookmarkToggle={onBookmarkToggle}
                />
            ))}
        </div>
    );
};
