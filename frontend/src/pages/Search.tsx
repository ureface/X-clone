import React, { useState } from "react";
import { searchUsers, searchPosts } from "../api/search";
import { UserResponse, PostResponse } from "../types";
import { PostList } from "../components/post/PostList";
import { Link } from "react-router-dom";
import "./Search.css";

export const Search: React.FC = () => {
    const [q, setQ] = useState("");
    const [users, setUsers] = useState<UserResponse[]>([]);
    const [posts, setPosts] = useState<PostResponse[]>([]);
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!q.trim()) return;

        setLoading(true);
        setPosts([]);
        setUsers([]);

        try {
            const [usersData, postsData] = await Promise.all([
                searchUsers(q),
                searchPosts(q),
            ]);
            setUsers(usersData);
            setPosts(postsData);
            setSearched(true);
        } catch (err) {
            setUsers([]);
            setPosts([]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="search-container">
            <div className="search-header">
                <h2>Search</h2>
            </div>

            <form onSubmit={handleSearch} className="search-form">
                <input
                    className="search-input"
                    type="text"
                    placeholder="Search users or posts..."
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    maxLength={50}
                />
                <button
                    className="search-btn"
                    type="submit"
                    disabled={loading || !q.trim()}
                >
                    {loading ? "..." : "Search"}
                </button>
            </form>

            {searched && (
                <>
                    <div className="search-section">
                        <h3 className="search-section-title">
                            Users ({users.length})
                        </h3>
                        {users.length === 0 ? (
                            <p className="search-empty">No users found</p>
                        ) : (
                            users.map((user) => (
                                <Link
                                    key={user.id}
                                    to={`/profile/${user.username}`}
                                    className="search-user-card"
                                >
                                    <span className="search-user-name">
                                        {user.full_name || user.username}
                                    </span>
                                    <span className="search-user-username">
                                        @{user.username}
                                    </span>
                                    {user.bio && (
                                        <span className="search-user-bio">
                                            {user.bio}
                                        </span>
                                    )}
                                </Link>
                            ))
                        )}
                    </div>

                    <div className="search-section">
                        <h3 className="search-section-title">
                            Posts ({posts.length})
                        </h3>
                        <PostList posts={posts} />
                    </div>
                </>
            )}
        </div>
    );
};
