import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
    getNotifications,
    markAsRead,
    markAllAsRead,
    NotificationResponse,
} from "../api/notifications";
import { formatDate } from "../utils/formatDate";
import { Loading } from "../components/common/Loading";
import "./Notifications.css";

const getNotificationText = (n: NotificationResponse): string => {
    const name = n.actor.full_name || n.actor.username;
    switch (n.type) {
        case "like":
            return `${name} liked your post`;
        case "follow":
            return `${name} started following you`;
        case "comment":
            return `${name} commented on your post`;
        case "retweet":
            return `${name} retweeted your post`;
        default:
            return `${name} interacted with you`;
    }
};

const getNotificationIcon = (type: NotificationResponse["type"]): string => {
    switch (type) {
        case "like":
            return "❤️";
        case "follow":
            return "👤";
        case "comment":
            return "💬";
        case "retweet":
            return "🔁";
        default:
            return "🔔";
    }
};

export const Notifications: React.FC = () => {
    const navigate = useNavigate();
    const [notifications, setNotifications] = useState<NotificationResponse[]>(
        [],
    );
    const [loading, setLoading] = useState(true);
    const [markingAll, setMarkingAll] = useState(false);

    const fetchNotifications = useCallback(async () => {
        setLoading(true);
        try {
            const data = await getNotifications();
            setNotifications(data);
        } catch (err) {
            console.error("Failed to fetch notifications", err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchNotifications();
    }, [fetchNotifications]);

    const handleClick = async (n: NotificationResponse) => {
        if (!n.is_read) {
            await markAsRead(n.id);
            setNotifications((prev) =>
                prev.map((item) =>
                    item.id === n.id ? { ...item, is_read: true } : item,
                ),
            );
        }

        if (n.type === "follow") {
            navigate(`/profile/${n.actor.username}`);
        } else if (n.post_id) {
            navigate(`/posts/${n.post_id}`);
        }
    };

    const handleMarkAll = async () => {
        setMarkingAll(true);
        try {
            await markAllAsRead();
            setNotifications((prev) =>
                prev.map((n) => ({ ...n, is_read: true })),
            );
        } finally {
            setMarkingAll(false);
        }
    };

    const unreadCount = notifications.filter((n) => !n.is_read).length;

    return (
        <div className="notifications-container">
            <div className="notifications-header">
                <h2>Notifications</h2>
                {unreadCount > 0 && (
                    <button
                        className="notifications-mark-all"
                        onClick={handleMarkAll}
                        disabled={markingAll}
                    >
                        {markingAll ? "Marking..." : "Mark all as read"}
                    </button>
                )}
            </div>

            {loading ? (
                <Loading />
            ) : notifications.length === 0 ? (
                <div className="notifications-empty">
                    <span>🔔</span>
                    <p>No notifications yet</p>
                </div>
            ) : (
                <div>
                    {notifications.map((n) => (
                        <div
                            key={n.id}
                            className={`notification-item ${!n.is_read ? "notification-item--unread" : ""}`}
                            onClick={() => handleClick(n)}
                        >
                            <div className="notification-icon">
                                {getNotificationIcon(n.type)}
                            </div>

                            <div className="notification-avatar">
                                {n.actor.profile_image_url ? (
                                    <img
                                        src={n.actor.profile_image_url}
                                        alt={n.actor.username}
                                    />
                                ) : (
                                    <div className="notification-avatar__placeholder">
                                        {(n.actor.full_name ||
                                            n.actor.username)[0].toUpperCase()}
                                    </div>
                                )}
                            </div>

                            <div className="notification-content">
                                <p className="notification-text">
                                    {getNotificationText(n)}
                                </p>
                                <span className="notification-time">
                                    {formatDate(n.created_at)}
                                </span>
                            </div>

                            {!n.is_read && <div className="notification-dot" />}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
