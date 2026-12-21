import React, { useState } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { confirmEmailChange } from "../api/auth";
import { Button } from "../components/common/Button";
import "./Auth.css";

export const ConfirmEmailChange: React.FC = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { logout } = useAuth();
    const token = searchParams.get("token");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    if (!token) {
        return (
            <div className="auth-container">
                <div className="auth-card">
                    <h1 className="auth-title">Invalid Link</h1>
                    <p style={{ color: "#71767b", textAlign: "center" }}>
                        This link is invalid or has expired.
                    </p>
                </div>
            </div>
        );
    }

    const handleConfirm = async () => {
        setLoading(true);
        setError("");

        try {
            await confirmEmailChange(token);
            setSuccess("✅ Email updated! Redirecting to login...");
            logout();
            setTimeout(() => navigate("/login"), 2500);
        } catch (err: any) {
            const detail = err.response?.data?.detail;
            setError(
                typeof detail === "string" ? detail : "Invalid or expired link",
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h1 className="auth-title">Confirm New Email</h1>

                {error && (
                    <p style={{ color: "#f4212e", fontSize: 14, marginBottom: 12 }}>
                        {error}
                    </p>
                )}
                {success && (
                    <p style={{ color: "#00ba7c", fontSize: 14, marginBottom: 12 }}>
                        {success}
                    </p>
                )}

                <Button
                    onClick={handleConfirm}
                    loading={loading}
                    disabled={!!success}
                    style={{ width: "100%" }}
                >
                    Confirm email change
                </Button>

                <p className="auth-link">
                    <Link to="/login">Back to sign in</Link>
                </p>
            </div>
        </div>
    );
};
