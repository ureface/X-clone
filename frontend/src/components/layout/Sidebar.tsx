import React, { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import "./Sidebar.css";

export const Sidebar: React.FC = () => {
    const { user } = useAuth();
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    if (!user) return null;

    return (
        <aside className="sidebar">
            <div className="sidebar-links">
                <Link to="/feed" className="sidebar-link">
                    🏠 Home
                </Link>
                <Link to="/search" className="sidebar-link">
                    🔍 Explore
                </Link>
                <Link to="/chats" className="sidebar-link">
                    💬 Messages
                </Link>
                <Link to="/bookmarks" className="sidebar-link">
                    🔖 Bookmarks
                </Link>
                <Link to="/notifications" className="sidebar-link">
                    🔔 Notifications
                </Link>
                <Link to={`/profile/${user.username}`} className="sidebar-link">
                    👤 Profile
                </Link>

                <div ref={menuRef}>
                    <button
                        className="sidebar-link"
                        style={{
                            background: "none",
                            border: "none",
                            cursor: "pointer",
                            width: "100%",
                            textAlign: "left",
                            fontFamily: "inherit",
                            fontSize: "18px",
                            fontWeight: 500,
                            color: "#e7e9ea",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            padding: "12px 16px",
                            borderRadius: "24px",
                        }}
                        onClick={() => setMenuOpen((prev) => !prev)}
                    >
                        <span>⚙️ More</span>
                        <span style={{ fontSize: 12 }}>
                            {menuOpen ? "▲" : "▼"}
                        </span>
                    </button>

                    {menuOpen && (
                        <div style={{ paddingLeft: 8 }}>
                            <Link
                                to="/settings"
                                className="sidebar-link"
                                onClick={() => setMenuOpen(false)}
                            >
                                🔒 Settings & Privacy
                            </Link>
                        </div>
                    )}
                </div>
            </div>

            <div className="sidebar-user">
                <Link to={`/profile/${user.username}`} className="sidebar-link">
                    {user.profile_image_url ? (
                        <img
                            src={user.profile_image_url}
                            alt={user.username}
                            className="sidebar-avatar"
                        />
                    ) : (
                        <div className="sidebar-avatar sidebar-avatar--placeholder">
                            {(user.full_name || user.username)[0].toUpperCase()}
                        </div>
                    )}
                    <div className="sidebar-user-info">
                        <span className="sidebar-user-name">
                            {user.full_name || user.username}
                        </span>
                        <span className="sidebar-user-username">
                            @{user.username}
                        </span>
                    </div>
                </Link>
            </div>
        </aside>
    );
};
