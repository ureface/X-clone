import React, { useState } from "react";
import { PostResponse } from "../../types";
import { likePost, unlikePost } from "../../api/likes";
import { deletePost, retweetPost } from "../../api/posts";
import { bookmarkPost, unbookmarkPost } from "../../api/bookmarks";
import { useAuth } from "../../hooks/useAuth";
import { formatDate } from "../../utils/formatDate";
import { CommentSection } from "./CommentSection";
import "./PostCard.css";

interface PostCardProps {
    post: PostResponse;
    onDelete?: () => void;
    onLikeToggle?: () => void;
    onRetweet?: () => void;
    onBookmarkToggle?: () => void;
}

export const PostCard: React.FC<PostCardProps> = ({
    post,
    onDelete,
    onLikeToggle,
    onRetweet,
    onBookmarkToggle,
}) => {
    const { user } = useAuth();

    const isRetweet = !!post.original_post;
    const displayPost = isRetweet ? post.original_post! : post;

    const [isLiked, setIsLiked] = useState(displayPost.is_liked);
    const [likesCount, setLikesCount] = useState(displayPost.likes_count);
    const [isBookmarked, setIsBookmarked] = useState(
        displayPost.is_bookmarked ?? false,
    );
    const [isDeleting, setIsDeleting] = useState(false);
    const [isRetweeting, setIsRetweeting] = useState(false);
    const [isBookmarking, setIsBookmarking] = useState(false);
    const [showComments, setShowComments] = useState(false);

    const handleLike = async () => {
        if (!user) return;
        try {
            if (isLiked) {
                await unlikePost(displayPost.id);
                setLikesCount((prev) => prev - 1);
                setIsLiked(false);
            } else {
                await likePost(displayPost.id);
                setLikesCount((prev) => prev + 1);
                setIsLiked(true);
            }
            onLikeToggle?.();
        } catch (error) {
            console.error("Failed to toggle like:", error);
        }
    };

    const handleRetweet = async () => {
        if (!user) return;
        setIsRetweeting(true);
        try {
            await retweetPost(displayPost.id);
            onRetweet?.();
        } catch (error: any) {
            if (error.response?.status === 400) {
                alert("You have already retweeted this post");
            } else {
                alert("Failed to retweet post");
            }
        } finally {
            setIsRetweeting(false);
        }
    };

    const handleBookmark = async () => {
        if (!user) return;
        setIsBookmarking(true);
        try {
            if (isBookmarked) {
                await unbookmarkPost(displayPost.id);
                setIsBookmarked(false);
            } else {
                await bookmarkPost(displayPost.id);
                setIsBookmarked(true);
            }
            onBookmarkToggle?.();
        } catch (error) {
            console.error("Failed to toggle bookmark:", error);
        } finally {
            setIsBookmarking(false);
        }
    };

    const handleDelete = async () => {
        if (!window.confirm("Are you sure you want to delete this post?"))
            return;
        setIsDeleting(true);
        try {
            await deletePost(displayPost.id);
            onDelete?.();
        } catch (error) {
            alert("Failed to delete post");
        } finally {
            setIsDeleting(false);
        }
    };

    const isOwnPost = user?.id === displayPost.author_id;

    return (
        <div className="post-card">
            {isRetweet && (
                <div className="retweet-indicator">
                    <span className="retweet-icon">🔁</span>
                    <span className="retweet-text">
                        {user?.id === post.author_id
                            ? "You"
                            : post.author.username}{" "}
                        retweeted
                    </span>
                </div>
            )}

            <div className="post-header">
                <div className="post-author">
                    <span className="author-name">
                        {displayPost.author.full_name ||
                            displayPost.author.username}
                    </span>
                    <span className="author-username">
                        @{displayPost.author.username}
                    </span>
                    <span className="post-date">
                        {" "}
                        · {formatDate(displayPost.created_at)}
                    </span>
                </div>
                {isOwnPost && (
                    <button
                        className="delete-btn"
                        onClick={handleDelete}
                        disabled={isDeleting}
                    >
                        {isDeleting ? "..." : "🗑️"}
                    </button>
                )}
            </div>

            <div className="post-content">
                <p>{displayPost.content}</p>
            </div>

            <div className="post-actions">
                <button
                    className={`like-btn ${isLiked ? "liked" : ""}`}
                    onClick={handleLike}
                    disabled={!user}
                >
                    <span className="like-icon">{isLiked ? "❤️" : "🤍"}</span>
                    <span className="like-count">{likesCount}</span>
                </button>

                <button
                    className="retweet-btn"
                    onClick={handleRetweet}
                    disabled={!user || isRetweeting || isOwnPost}
                    title={
                        isOwnPost ? "Can't retweet your own post" : "Retweet"
                    }
                >
                    <span className="retweet-icon">🔁</span>
                    <span className="retweet-text">
                        {isRetweeting ? "..." : "Retweet"}
                    </span>
                </button>

                <button
                    className="retweet-btn"
                    onClick={() => setShowComments(!showComments)}
                >
                    <span className="retweet-icon">💬</span>
                    <span className="retweet-text">Comments</span>
                </button>

                <button
                    className={`bookmark-btn ${isBookmarked ? "bookmarked" : ""}`}
                    onClick={handleBookmark}
                    disabled={!user || isBookmarking}
                    title={isBookmarked ? "Remove bookmark" : "Bookmark"}
                >
                    <span className="bookmark-icon">
                        {isBookmarked ? "🔖" : "🏷️"}
                    </span>
                </button>
            </div>

            {showComments && <CommentSection postId={displayPost.id} />}
        </div>
    );
};
