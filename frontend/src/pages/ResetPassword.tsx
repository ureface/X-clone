import React, { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import apiClient from "../api/client";
import "./Auth.css";

export const ResetPassword: React.FC = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const token = searchParams.get("token");

    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const { logout } = useAuth();
    const [success, setSuccess] = useState("");

    if (!token) {
        return (
            <div className="auth-container">
                <div className="auth-card">
                    <h1 className="auth-title">Invalid Link</h1>
                    <p style={{ color: "#71767b", textAlign: "center" }}>
                        This reset link is invalid or has expired.
                    </p>
                </div>
            </div>
        );
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (newPassword !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        setLoading(true);
        setError("");

        try {
            await apiClient.post("/api/auth/reset-password/confirm", {
                token,
                new_password: newPassword,
            });
            setSuccess(
                "✅ Password reset successfully! Redirecting to login...",
            );
            logout();
            setTimeout(() => navigate("/login"), 2500);
        } catch (err: any) {
            setError(err.response?.data?.detail || "Failed to reset password");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h1 className="auth-title">Set New Password</h1>

                <form onSubmit={handleSubmit}>
                    <input
                        className="input"
                        type="password"
                        placeholder="New password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                        minLength={8}
                        maxLength={72}
                        style={{ width: "100%", marginBottom: 16 }}
                    />
                    <input
                        className="input"
                        type="password"
                        placeholder="Confirm new password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        minLength={8}
                        style={{ width: "100%", marginBottom: 16 }}
                    />

                    {error && (
                        <p
                            style={{
                                color: "#f4212e",
                                fontSize: 14,
                                marginBottom: 12,
                            }}
                        >
                            {error}
                        </p>
                    )}
                    {success && (
                        <p
                            style={{
                                color: "#00ba7c",
                                fontSize: 14,
                                marginBottom: 12,
                            }}
                        >
                            {success}
                        </p>
                    )}

                    <button
                        className="btn btn-primary"
                        type="submit"
                        disabled={loading}
                        style={{ width: "100%" }}
                    >
                        {loading ? "Resetting..." : "Reset Password"}
                    </button>
                </form>
            </div>
        </div>
    );
};
