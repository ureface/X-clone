import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import "./Navbar.css";

export const Navbar: React.FC = () => {
    const { user, logout } = useAuth();
    const [menuOpen, setMenuOpen] = useState(false);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);
    const navigate = useNavigate();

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

    useEffect(() => {
        document.body.style.overflow = drawerOpen ? "hidden" : "";
        return () => {
            document.body.style.overflow = "";
        };
    }, [drawerOpen]);

    const go = (path: string) => {
        navigate(path);
        setDrawerOpen(false);
    };

    const handleLogout = () => {
        logout();
        setDrawerOpen(false);
        setMenuOpen(false);
        navigate("/login");
    };

    return (
        <>
            <nav className="navbar">
                <div className="navbar-content">
                    {user && (
                        <button
                            className="navbar-avatar-btn"
                            onClick={() => setDrawerOpen(true)}
                        >
                            {user.profile_image_url ? (
                                <img
                                    src={user.profile_image_url}
                                    alt={user.username}
                                    className="navbar-avatar-img"
                                />
                            ) : (
                                <div className="navbar-avatar-placeholder">
                                    {(user.full_name ||
                                        user.username)[0].toUpperCase()}
                                </div>
                            )}
                        </button>
                    )}

                    <Link to="/feed" className="logo">
                        𝕏
                    </Link>

                    <div className="nav-links">
                        {user ? (
                            <div className="dot-menu" ref={menuRef}>
                                <button
                                    className="dot-menu__trigger"
                                    onClick={() => setMenuOpen((p) => !p)}
                                >
                                    ⋮
                                </button>
                                {menuOpen && (
                                    <div className="dot-menu__dropdown">
                                        <button
                                            className="dot-menu__item dot-menu__item--danger"
                                            onClick={handleLogout}
                                        >
                                            Logout
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <>
                                <Link to="/login" className="nav-link">
                                    Login
                                </Link>
                                <Link to="/register" className="nav-link">
                                    Register
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </nav>

            {user && (
                <>
                    <div
                        className={`drawer-backdrop ${drawerOpen ? "drawer-backdrop--open" : ""}`}
                        onClick={() => setDrawerOpen(false)}
                    />
                    <aside
                        className={`drawer ${drawerOpen ? "drawer--open" : ""}`}
                    >
                        <div className="drawer-user">
                            <div className="drawer-avatar">
                                {user.profile_image_url ? (
                                    <img
                                        src={user.profile_image_url}
                                        alt={user.username}
                                        className="drawer-avatar-img"
                                    />
                                ) : (
                                    <div className="drawer-avatar-placeholder">
                                        {(user.full_name ||
                                            user.username)[0].toUpperCase()}
                                    </div>
                                )}
                            </div>
                            <div>
                                <div className="drawer-name">
                                    {user.full_name || user.username}
                                </div>
                                <div className="drawer-username">
                                    @{user.username}
                                </div>
                            </div>
                        </div>

                        <div className="drawer-stats">
                            <span>
                                <strong>{user.following_count}</strong>{" "}
                                Following
                            </span>
                            <span>
                                <strong>{user.followers_count}</strong>{" "}
                                Followers
                            </span>
                        </div>

                        <nav className="drawer-nav">
                            <button
                                className="drawer-link"
                                onClick={() => go("/feed")}
                            >
                                🏠 Home
                            </button>
                            <button
                                className="drawer-link"
                                onClick={() => go("/search")}
                            >
                                🔍 Explore
                            </button>
                            <button
                                className="drawer-link"
                                onClick={() => go("/chats")}
                            >
                                💬 Messages
                            </button>
                            <button
                                className="drawer-link"
                                onClick={() => go("/ai-chat")}
                            >
                                ✨ AI Assistant
                            </button>
                            <button
                                className="drawer-link"
                                onClick={() => go("/bookmarks")}
                            >
                                🔖 Bookmarks
                            </button>
                            <button
                                className="drawer-link"
                                onClick={() => go("/notifications")}
                            >
                                🔔 Notifications
                            </button>
                            <button
                                className="drawer-link"
                                onClick={() => go(`/profile/${user.username}`)}
                            >
                                👤 Profile
                            </button>
                            <button
                                className="drawer-link"
                                onClick={() => go("/settings")}
                            >
                                ⚙️ Settings & Privacy
                            </button>
                        </nav>

                        <div className="drawer-footer">
                            <button
                                className="drawer-logout"
                                onClick={handleLogout}
                            >
                                Logout @{user.username}
                            </button>
                        </div>
                    </aside>
                </>
            )}
        </>
    );
};
