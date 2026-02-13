import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { getUserByUsername } from "../api/users";
import { getUserPosts } from "../api/posts";
import {
    followUser,
    unfollowUser,
    getUserFollowers,
    getUserFollowing,
} from "../api/follows";
import { UserProfile, PostResponse } from "../types";
import { useAuth } from "../hooks/useAuth";
import { PostList } from "../components/post/PostList";
import { Loading } from "../components/common/Loading";
import { Button } from "../components/common/Button";
import "./Profile.css";

export const Profile: React.FC = () => {
    const { username } = useParams<{ username: string }>();
    const { user: currentUser } = useAuth();

    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [posts, setPosts] = useState<PostResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [followLoading, setFollowLoading] = useState(false);

    const fetchProfile = async () => {
        if (!username) return;

        setLoading(true);
        try {
            const [userData, userPosts] = await Promise.all([
                getUserByUsername(username),
                getUserPosts(username),
            ]);
            setProfile(userData);
            setPosts(userPosts);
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
            await followUser(username);
            await fetchProfile();
        } catch (err: any) {
            if (err.response?.status === 400) {
                await unfollowUser(username);
                await fetchProfile();
            }
        } finally {
            setFollowLoading(false);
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
                    <Button
                        onClick={handleFollowToggle}
                        loading={followLoading}
                        variant="secondary"
                    >
                        Follow
                    </Button>
                )}
            </div>

            <div className="profile-posts">
                <h4 className="posts-title">Posts</h4>
                <PostList posts={posts} onPostDelete={fetchProfile} />
            </div>
        </div>
    );
};
