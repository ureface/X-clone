import React, { useEffect, useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import { PostResponse } from "../../types";
import { likePost, unlikePost } from "../../api/likes";
import { CommentSection } from "./CommentSection";
import { retweetPost, unretweetPost } from "../../api/posts";
import { bookmarkPost, unbookmarkPost } from "../../api/bookmarks";
import { formatDate } from "../../utils/formatDate";
import { Link } from "react-router-dom";
import "./ImageLightbox.css";

interface ImageLightboxProps {
    images: string[];
    currentIndex: number;
    post: PostResponse;
    onClose: () => void;
    onPrev: () => void;
    onNext: () => void;
    onLikeToggle?: () => void;
    onRetweet?: () => void;
    onBookmarkToggle?: () => void;
}

export const ImageLightbox: React.FC<ImageLightboxProps> = ({
    images,
    currentIndex,
    post,
    onClose,
    onPrev,
    onNext,
    onLikeToggle,
    onRetweet,
    onBookmarkToggle,
}) => {
    const { user } = useAuth();
    const isRetweet = !!post.original_post;
    const displayPost = isRetweet ? post.original_post! : post;
    const isOwnPost = user?.id === post.author_id && !isRetweet;

    const [isLiked, setIsLiked] = useState(displayPost.is_liked);
    const [showComments, setShowComments] = useState(false);
    const [likesCount, setLikesCount] = useState(displayPost.likes_count);
    const [isBookmarked, setIsBookmarked] = useState(
        displayPost.is_bookmarked ?? false,
    );
    const [isRetweetedByMe, setIsRetweetedByMe] = useState(
        displayPost.is_retweeted_by_me ?? false,
    );
    const [isRetweeting, setIsRetweeting] = useState(false);
    const [isBookmarking, setIsBookmarking] = useState(false);

    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
            if (e.key === "ArrowLeft") onPrev();
            if (e.key === "ArrowRight") onNext();
        };
        document.addEventListener("keydown", handleKey);
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", handleKey);
            document.body.style.overflow = "";
        };
    }, [onClose, onPrev, onNext]);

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

    return (
        <div className="lightbox" onClick={onClose}>
            <div
                className="lightbox__media"
                onClick={(e) => e.stopPropagation()}
            >
                <button className="lightbox__close" onClick={onClose}>
                    ✕
                </button>

                {images.length > 1 && currentIndex > 0 && (
                    <button
                        className="lightbox__nav lightbox__nav--prev"
                        onClick={onPrev}
                    >
                        ‹
                    </button>
                )}

                <img
                    src={images[currentIndex]}
                    alt="post"
                    className="lightbox__img"
                />

                {images.length > 1 && currentIndex < images.length - 1 && (
                    <button
                        className="lightbox__nav lightbox__nav--next"
                        onClick={onNext}
                    >
                        ›
                    </button>
                )}

                {images.length > 1 && (
                    <div className="lightbox__dots">
                        {images.map((_, i) => (
                            <span
                                key={i}
                                className={`lightbox__dot ${i === currentIndex ? "lightbox__dot--active" : ""}`}
                            />
                        ))}
                    </div>
                )}
            </div>

            <div
                className="lightbox__sidebar"
                onClick={(e) => e.stopPropagation()}
            >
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

                <div className="lightbox__author">
                    {displayPost.author.profile_image_url ? (
                        <img
                            src={displayPost.author.profile_image_url}
                            alt={displayPost.author.username}
                            className="lightbox__avatar"
                        />
                    ) : (
                        <div className="lightbox__avatar lightbox__avatar--placeholder">
                            {(displayPost.author.full_name ||
                                displayPost.author.username)[0].toUpperCase()}
                        </div>
                    )}
                    <div>
                        <Link
                            to={`/profile/${displayPost.author.username}`}
                            className="lightbox__author-name"
                            onClick={onClose}
                        >
                            {displayPost.author.full_name ||
                                displayPost.author.username}
                        </Link>
                        <p className="lightbox__author-username">
                            @{displayPost.author.username}
                        </p>
                    </div>
                </div>

                <p className="lightbox__content">{displayPost.content}</p>
                <p className="lightbox__date">
                    {formatDate(displayPost.created_at)}
                </p>

                <div className="post-actions">
                    <button
                        className={`like-btn ${isLiked ? "liked" : ""}`}
                        onClick={handleLike}
                        disabled={!user}
                    >
                        <span className="like-icon">
                            {isLiked ? "❤️" : "🤍"}
                        </span>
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
        </div>
    );
};
