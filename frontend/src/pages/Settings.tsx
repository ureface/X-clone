import React, { useState } from "react";
import apiClient from "../api/client";
import "./Settings.css";

export const Settings: React.FC = () => {
    const [passwordEmail, setPasswordEmail] = useState("");
    const [passwordMsg, setPasswordMsg] = useState("");
    const [passwordError, setPasswordError] = useState("");
    const [passwordLoading, setPasswordLoading] = useState(false);

    const [emailForm, setEmailForm] = useState({
        current_password: "",
        new_email: "",
    });
    const [emailMsg, setEmailMsg] = useState("");
    const [emailError, setEmailError] = useState("");
    const [emailLoading, setEmailLoading] = useState(false);

    const handlePasswordReset = async (e: React.FormEvent) => {
        e.preventDefault();
        setPasswordLoading(true);
        setPasswordMsg("");
        setPasswordError("");
        try {
            await apiClient.post("/api/auth/reset-password", {
                email: passwordEmail,
            });
            setPasswordMsg("✅ Reset link sent! Check your inbox.");
            setPasswordEmail("");
        } catch (err: any) {
            setPasswordError(
                err.response?.data?.detail || "Failed to send reset email",
            );
        } finally {
            setPasswordLoading(false);
        }
    };

    const handleEmailReset = async (e: React.FormEvent) => {
        e.preventDefault();
        setEmailLoading(true);
        setEmailMsg("");
        setEmailError("");
        try {
            await apiClient.post("/api/auth/reset-email", emailForm);
            setEmailMsg("✅ Email updated successfully!");
            setEmailForm({ current_password: "", new_email: "" });
        } catch (err: any) {
            setEmailError(
                err.response?.data?.detail || "Failed to update email",
            );
        } finally {
            setEmailLoading(false);
        }
    };

    return (
        <div className="settings-container">
            <div className="settings-header">
                <h2>Settings & Privacy</h2>
            </div>

            <div className="settings-section">
                <h3 className="settings-section-title">🔑 Reset Password</h3>
                <p className="settings-section-desc">
                    Enter your email and we'll send you a reset link.
                </p>
                <form onSubmit={handlePasswordReset} className="settings-form">
                    <input
                        className="settings-input"
                        type="email"
                        placeholder="Your email address"
                        value={passwordEmail}
                        onChange={(e) => setPasswordEmail(e.target.value)}
                        required
                    />
                    {passwordError && (
                        <p className="settings-error">{passwordError}</p>
                    )}
                    {passwordMsg && (
                        <p className="settings-success">{passwordMsg}</p>
                    )}
                    <button
                        className="settings-btn"
                        type="submit"
                        disabled={passwordLoading}
                    >
                        {passwordLoading ? "Sending..." : "Send Reset Link"}
                    </button>
                </form>
            </div>

            <div className="settings-section">
                <h3 className="settings-section-title">📧 Change Email</h3>
                <p className="settings-section-desc">
                    Verify your identity with your current password.
                </p>
                <form onSubmit={handleEmailReset} className="settings-form">
                    <input
                        className="settings-input"
                        type="password"
                        placeholder="Current password"
                        value={emailForm.current_password}
                        onChange={(e) =>
                            setEmailForm({
                                ...emailForm,
                                current_password: e.target.value,
                            })
                        }
                        required
                        minLength={6}
                    />
                    <input
                        className="settings-input"
                        type="email"
                        placeholder="New email address"
                        value={emailForm.new_email}
                        onChange={(e) =>
                            setEmailForm({
                                ...emailForm,
                                new_email: e.target.value,
                            })
                        }
                        required
                    />
                    {emailError && (
                        <p className="settings-error">{emailError}</p>
                    )}
                    {emailMsg && <p className="settings-success">{emailMsg}</p>}
                    <button
                        className="settings-btn"
                        type="submit"
                        disabled={emailLoading}
                    >
                        {emailLoading ? "Updating..." : "Update Email"}
                    </button>
                </form>
            </div>
        </div>
    );
};
