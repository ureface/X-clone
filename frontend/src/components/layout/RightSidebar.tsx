import React, { useState } from "react";
import { Link } from "react-router-dom";
import { searchUsers, searchPosts } from "../../api/search";
import { UserResponse, PostResponse } from "../../types";
import "./RightSidebar.css";

export const RightSidebar: React.FC = () => {
    const [q, setQ] = useState("");
    const [users, setUsers] = useState<UserResponse[]>([]);
    const [posts, setPosts] = useState<PostResponse[]>([]);
    const [loading, setLoading] = useState(false);
    const [open, setOpen] = useState(false);

    const handleSearch = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setQ(value);
        if (!value.trim()) {
            setUsers([]);
            setPosts([]);
            setOpen(false);
            return;
        }
        setLoading(true);
        try {
            const [u, p] = await Promise.all([
                searchUsers(value),
                searchPosts(value),
            ]);
            setUsers(u);
            setPosts(p);
            setOpen(true);
        } catch {
            setUsers([]);
            setPosts([]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <aside className="right-sidebar">
            <div className="right-sidebar-search">
                <input
                    className="right-sidebar-input"
                    type="text"
                    placeholder="Search..."
                    value={q}
                    onChange={handleSearch}
                />
                {loading && (
                    <div className="right-sidebar-loading">Searching...</div>
                )}
                {open && (
                    <div className="right-sidebar-results">
                        {users.length > 0 && (
                            <div>
                                <p className="right-sidebar-section">Users</p>
                                {users.map((user) => (
                                    <Link
                                        key={user.id}
                                        to={`/profile/${user.username}`}
                                        className="right-sidebar-item"
                                        onClick={() => {
                                            setOpen(false);
                                            setQ("");
                                        }}
                                    >
                                        <span className="right-sidebar-name">
                                            {user.full_name || user.username}
                                        </span>
                                        <span className="right-sidebar-username">
                                            @{user.username}
                                        </span>
                                    </Link>
                                ))}
                            </div>
                        )}
                        {posts.length > 0 && (
                            <div>
                                <p className="right-sidebar-section">Posts</p>
                                {posts.map((post) => (
                                    <Link
                                        key={post.id}
                                        to={`/posts/${post.id}`}
                                        className="right-sidebar-item"
                                        onClick={() => {
                                            setOpen(false);
                                            setQ("");
                                        }}
                                    >
                                        <span className="right-sidebar-name">
                                            @{post.author.username}
                                        </span>
                                        <span className="right-sidebar-post">
                                            {post.content.slice(0, 60)}
                                            {post.content.length > 60
                                                ? "..."
                                                : ""}
                                        </span>
                                    </Link>
                                ))}
                            </div>
                        )}
                        {users.length === 0 && posts.length === 0 && (
                            <p className="right-sidebar-empty">
                                No results found
                            </p>
                        )}
                    </div>
                )}
            </div>
        </aside>
    );
};
