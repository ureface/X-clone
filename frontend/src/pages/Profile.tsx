import React, { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { getUserByUsername, uploadAvatar } from "../api/users";
import { getUserPosts } from "../api/posts";
import { getUserLikes } from "../api/likes";
import { followUser, unfollowUser } from "../api/follows";
import { getUserReplies } from "../api/comments";
import { findOrCreateDM } from "../api/chats";
import { CommentResponse } from "../types";
import { UserProfile, PostResponse } from "../types";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { PostList } from "../components/post/PostList";
import { Loading } from "../components/common/Loading";
import { Button } from "../components/common/Button";
import "./Profile.css";

export const Profile: React.FC = () => {
    const { username } = useParams<{ username: string }>();
    const { user: currentUser, refreshUser } = useAuth();
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [posts, setPosts] = useState<PostResponse[]>([]);
    const [replies, setReplies] = useState<CommentResponse[]>([]);
    const [likes, setLikes] = useState<PostResponse[]>([]);
    const [activeTab, setActiveTab] = useState<"posts" | "replies" | "likes">(
        "posts",
    );
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [followLoading, setFollowLoading] = useState(false);
    const [isFollowing, setIsFollowing] = useState(false);
    const [avatarUploading, setAvatarUploading] = useState(false);
    const [messageLoading, setMessageLoading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const navigate = useNavigate();

    const fetchProfile = async () => {
        if (!username) return;
        setLoading(true);
        try {
            const [userData, userPosts, userReplies, userLikes] =
                await Promise.all([
                    getUserByUsername(username),
                    getUserPosts(username),
                    getUserReplies(username),
                    getUserLikes(username),
                ]);
            setProfile(userData);
            setIsFollowing(userData.is_following);
            setPosts(userPosts);
            setReplies(userReplies);
            setLikes(userLikes);
            setError("");
        } catch (err: any) {
            setError(err.response?.data?.detail || "Failed to load profile");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, [username]);

    const handleFollowToggle = async () => {
        if (!username || !currentUser) return;
        setFollowLoading(true);
        try {
            if (isFollowing) {
                await unfollowUser(username);
                setIsFollowing(false);
            } else {
                await followUser(username);
                setIsFollowing(true);
            }
            await fetchProfile();
        } catch (err: any) {
            console.error("Follow toggle failed:", err);
        } finally {
            setFollowLoading(false);
        }
    };

    const handleMessageClick = async () => {
        if (!profile || !currentUser || messageLoading) return;
        setMessageLoading(true);
        try {
            const chat = await findOrCreateDM(profile.id);
            navigate("/chats", { state: { openChatId: chat.id } });
        } catch (err: any) {
            alert(err.response?.data?.detail || "Failed to start message");
        } finally {
            setMessageLoading(false);
        }
    };

    const handleAvatarClick = () => {
        fileInputRef.current?.click();
    };

    const handleAvatarChange = async (
        e: React.ChangeEvent<HTMLInputElement>,
    ) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setAvatarUploading(true);
        try {
            await uploadAvatar(file);
            await fetchProfile();
            await refreshUser();
        } catch (err: any) {
            alert(err.response?.data?.detail || "Failed to upload avatar");
        } finally {
            setAvatarUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = "";
        }
    };

    if (loading) return <Loading />;
    if (error || !profile)
        return (
            <div className="error-message">{error || "Profile not found"}</div>
        );

    const isOwnProfile = currentUser?.id === profile.id;

    return (
        <div className="profile-container">
            <div className="profile-header">
                <h2>@{profile.username}</h2>
            </div>
            <div className="profile-info">
                <div className="profile-avatar-wrapper">
                    <div
                        className={`profile-avatar ${isOwnProfile ? "profile-avatar--editable" : ""}`}
                        onClick={isOwnProfile ? handleAvatarClick : undefined}
                        title={isOwnProfile ? "Click to change avatar" : ""}
                    >
                        {profile.profile_image_url ? (
                            <img
                                src={profile.profile_image_url}
                                alt={profile.username}
                                className="profile-avatar__img"
                            />
                        ) : (
                            <div className="profile-avatar__placeholder">
                                {(profile.full_name ||
                                    profile.username)[0].toUpperCase()}
                            </div>
                        )}
                        {isOwnProfile && (
                            <div className="profile-avatar__overlay">
                                {avatarUploading ? "⏳" : "📷"}
                            </div>
                        )}
                    </div>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp"
                        style={{ display: "none" }}
                        onChange={handleAvatarChange}
                    />
                </div>
                <div className="profile-details">
                    <h3 className="profile-name">
                        {profile.full_name || profile.username}
                    </h3>
                    <p className="profile-username">@{profile.username}</p>
                    {profile.bio && (
                        <p className="profile-bio">{profile.bio}</p>
                    )}
                </div>
                <div className="profile-stats">
                    <div className="stat">
                        <span className="stat-value">
                            {profile.posts_count}
                        </span>
                        <span className="stat-label">Posts</span>
                    </div>
                    <div className="stat">
                        <span className="stat-value">
                            {profile.followers_count}
                        </span>
                        <span className="stat-label">Followers</span>
                    </div>
                    <div className="stat">
                        <span className="stat-value">
                            {profile.following_count}
                        </span>
                        <span className="stat-label">Following</span>
                    </div>
                </div>

                {!isOwnProfile && currentUser && (
                    <div className="profile-actions">
                        <Button
                            onClick={handleFollowToggle}
                            loading={followLoading}
                            variant={isFollowing ? "danger" : "secondary"}
                        >
                            {isFollowing ? "Unfollow" : "Follow"}
                        </Button>
                        <Button
                            onClick={handleMessageClick}
                            loading={messageLoading}
                            variant="secondary"
                        >
                            Message
                        </Button>
                    </div>
                )}
            </div>
            <div className="profile-posts">
                <div
                    style={{
                        display: "flex",
                        borderBottom: "1px solid #2f3336",
                    }}
                >
                    <button
                        onClick={() => setActiveTab("posts")}
                        style={{
                            flex: 1,
                            padding: "16px",
                            background: "none",
                            border: "none",
                            color:
                                activeTab === "posts" ? "#e7e9ea" : "#71767b",
                            fontWeight: activeTab === "posts" ? 700 : 400,
                            cursor: "pointer",
                            borderBottom:
                                activeTab === "posts"
                                    ? "2px solid #1d9bf0"
                                    : "none",
                        }}
                    >
                        Posts
                    </button>
                    <button
                        onClick={() => setActiveTab("replies")}
                        style={{
                            flex: 1,
                            padding: "16px",
                            background: "none",
                            border: "none",
                            color:
                                activeTab === "replies" ? "#e7e9ea" : "#71767b",
                            fontWeight: activeTab === "replies" ? 700 : 400,
                            cursor: "pointer",
                            borderBottom:
                                activeTab === "replies"
                                    ? "2px solid #1d9bf0"
                                    : "none",
                        }}
                    >
                        Replies
                    </button>
                    <button
                        onClick={() => setActiveTab("likes")}
                        style={{
                            flex: 1,
                            padding: "16px",
                            background: "none",
                            border: "none",
                            color:
                                activeTab === "likes" ? "#e7e9ea" : "#71767b",
                            fontWeight: activeTab === "likes" ? 700 : 400,
                            cursor: "pointer",
                            borderBottom:
                                activeTab === "likes"
                                    ? "2px solid #1d9bf0"
                                    : "none",
                        }}
                    >
                        Likes
                    </button>
                </div>
                {activeTab === "posts" && (
                    <PostList posts={posts} onPostDelete={fetchProfile} />
                )}
                {activeTab === "replies" && (
                    <div>
                        {replies.length === 0 ? (
                            <div
                                style={{
                                    padding: "40px",
                                    textAlign: "center",
                                    color: "#71767b",
                                }}
                            >
                                No replies yet
                            </div>
                        ) : (
                            replies.map((reply) => (
                                <div
                                    key={reply.id}
                                    style={{
                                        padding: "16px",
                                        borderBottom: "1px solid #2f3336",
                                    }}
                                >
                                    <Link
                                        to={`/posts/${reply.post_id}`}
                                        style={{
                                            color: "#1d9bf0",
                                            fontSize: "13px",
                                        }}
                                    >
                                        Replied to: "
                                        {reply.post.content.slice(0, 50)}
                                        {reply.post.content.length > 50
                                            ? "..."
                                            : ""}
                                        "
                                    </Link>
                                    <p
                                        style={{
                                            color: "#e7e9ea",
                                            margin: "8px 0 0 0",
                                        }}
                                    >
                                        {reply.content}
                                    </p>
                                </div>
                            ))
                        )}
                    </div>
                )}
                {activeTab === "likes" && (
                    <PostList
                        posts={likes}
                        onPostDelete={fetchProfile}
                        onLikeToggle={fetchProfile}
                    />
                )}
            </div>
        </div>
    );
};
