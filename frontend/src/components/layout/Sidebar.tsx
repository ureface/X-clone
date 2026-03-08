import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import "./Sidebar.css";

export const Sidebar: React.FC = () => {
    const { user } = useAuth();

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
                <Link to="/bookmarks" className="sidebar-link">
                    🔖 Bookmarks
                </Link>
                <Link to={`/profile/${user.username}`} className="sidebar-link">
                    👤 Profile
                </Link>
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
