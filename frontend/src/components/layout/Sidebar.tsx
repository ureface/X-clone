import React, { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { getUnreadCount } from "../../api/notifications";
import "./Sidebar.css";
import { useEffect } from "react";

export const Sidebar: React.FC = () => {
    const { user } = useAuth();
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        if (!user) return;
        getUnreadCount()
            .then(setUnreadCount)
            .catch(() => {});

        const interval = setInterval(() => {
            getUnreadCount()
                .then(setUnreadCount)
                .catch(() => {});
        }, 30000);
        return () => clearInterval(interval);
    }, [user]);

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
                <Link to="/ai-chat" className="sidebar-link">
                    🤖 AI Assistant
                </Link>
                <Link to="/bookmarks" className="sidebar-link">
                    🔖 Bookmarks
                </Link>
                <Link
                    to="/notifications"
                    className="sidebar-link"
                    style={{
                        position: "relative",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                    }}
                >
                    <span>🔔 Notifications</span>
                    {unreadCount > 0 && (
                        <span
                            style={{
                                background: "#1d9bf0",
                                color: "white",
                                borderRadius: "10px",
                                fontSize: "12px",
                                fontWeight: 700,
                                padding: "1px 7px",
                                minWidth: "20px",
                                textAlign: "center",
                            }}
                        >
                            {unreadCount > 99 ? "99+" : unreadCount}
                        </span>
                    )}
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
