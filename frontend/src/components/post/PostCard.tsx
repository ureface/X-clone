import React, { useState, useRef, useEffect } from "react";
import { PostResponse } from "../../types";
import { likePost, unlikePost } from "../../api/likes";
import { deletePost, retweetPost, unretweetPost } from "../../api/posts";
import { bookmarkPost, unbookmarkPost } from "../../api/bookmarks";
import { useAuth } from "../../hooks/useAuth";
import { formatDate } from "../../utils/formatDate";
import { CommentSection } from "./CommentSection";
import { ImageGrid } from "./ImageGrid";
import { Link, useNavigate } from "react-router-dom";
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
    const navigate = useNavigate();

    const isRetweet = !!post.original_post;
    const displayPost = isRetweet ? post.original_post! : post;

    const [isLiked, setIsLiked] = useState(displayPost.is_liked);
    const [likesCount, setLikesCount] = useState(displayPost.likes_count);
    const [isBookmarked, setIsBookmarked] = useState(
        displayPost.is_bookmarked ?? false,
    );
    const [isDeleting, setIsDeleting] = useState(false);
    const [isRetweeting, setIsRetweeting] = useState(false);
    const [isRetweetedByMe, setIsRetweetedByMe] = useState(
        displayPost.is_retweeted_by_me ?? false,
    );
    const [isBookmarking, setIsBookmarking] = useState(false);
    const [showComments, setShowComments] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    const images = displayPost.images ?? [];

    useEffect(() => {
        setIsLiked(displayPost.is_liked);
        setLikesCount(displayPost.likes_count);
        setIsBookmarked(displayPost.is_bookmarked ?? false);
        setIsRetweetedByMe(displayPost.is_retweeted_by_me ?? false);
    }, [
        displayPost.id,
        displayPost.is_liked,
        displayPost.likes_count,
        displayPost.is_bookmarked,
        displayPost.is_retweeted_by_me,
    ]);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (
                menuRef.current &&
                !menuRef.current.contains(e.target as Node)
            ) {
                setMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () =>
            document.removeEventListener("mousedown", handleClickOutside);
    }, []);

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
            if (isRetweetedByMe) {
                await unretweetPost(displayPost.id);
                setIsRetweetedByMe(false);
            } else {
                await retweetPost(displayPost.id);
                setIsRetweetedByMe(true);
            }
            onRetweet?.();
        } catch (error: any) {
            alert(error.response?.data?.detail || "Failed to toggle retweet");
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
        setMenuOpen(false);
        try {
            await deletePost(displayPost.id);
            onDelete?.();
        } catch (error) {
            alert("Failed to delete post");
        } finally {
            setIsDeleting(false);
        }
    };

    const handleImageClick = (index: number) => {
        navigate(`/posts/${displayPost.id}/photo/${index}`);
    };

    const isOwnPost = user?.id === post.author_id && !isRetweet;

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
                    <Link
                        to={`/profile/${displayPost.author.username}`}
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 6,
                            textDecoration: "none",
                        }}
                    >
                        {displayPost.author.profile_image_url ? (
                            <img
                                src={displayPost.author.profile_image_url}
                                alt={displayPost.author.username}
                                style={{
                                    width: 40,
                                    height: 40,
                                    borderRadius: "50%",
                                    objectFit: "cover",
                                    marginRight: 8,
                                }}
                            />
                        ) : (
                            <div
                                style={{
                                    width: 40,
                                    height: 40,
                                    borderRadius: "50%",
                                    backgroundColor: "#1d9bf0",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontWeight: 700,
                                    color: "white",
                                    marginRight: 8,
                                    flexShrink: 0,
                                }}
                            >
                                {(displayPost.author.full_name ||
                                    displayPost.author
                                        .username)[0].toUpperCase()}
                            </div>
                        )}
                        <span className="author-name">
                            {user?.id === displayPost.author_id
                                ? "You"
                                : displayPost.author.full_name ||
                                  displayPost.author.username}
                        </span>
                        <span className="author-username">
                            @{displayPost.author.username}
                        </span>
                    </Link>
                    <span className="post-date">
                        {" "}
                        · {formatDate(displayPost.created_at)}
                    </span>
                </div>

                {isOwnPost && (
                    <div className="post-dot-menu" ref={menuRef}>
                        <button
                            className="post-dot-menu__trigger"
                            onClick={() => setMenuOpen((prev) => !prev)}
                            aria-label="Post options"
                        >
                            ⋮
                        </button>
                        {menuOpen && (
                            <div className="post-dot-menu__dropdown">
                                <button
                                    className="post-dot-menu__item post-dot-menu__item--danger"
                                    onClick={handleDelete}
                                    disabled={isDeleting}
                                >
                                    {isDeleting ? "Deleting..." : "🗑️ Delete"}
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>

            <div
                className="post-content"
                onClick={() => navigate(`/posts/${displayPost.id}`)}
                style={{ cursor: "pointer", padding: "4px 0 8px" }}
            >
                <p>{displayPost.content}</p>
                {images.length > 0 && (
                    <ImageGrid
                        images={images}
                        onImageClick={handleImageClick}
                    />
                )}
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
                    className={`retweet-btn ${isRetweetedByMe ? "retweeted" : ""}`}
                    onClick={handleRetweet}
                    disabled={!user || isRetweeting || isOwnPost}
                >
                    <span className="retweet-icon">
                        {isRetweetedByMe ? "✅" : "🔁"}
                    </span>
                    <span className="retweet-text">
                        {isRetweeting
                            ? "..."
                            : isRetweetedByMe
                              ? "Retweeted"
                              : "Retweet"}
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
