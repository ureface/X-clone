import React, { useState } from "react";
import { Link } from "react-router-dom";
import { forgotPassword } from "../api/auth";
import { Input } from "../components/common/Input";
import { Button } from "../components/common/Button";
import "./Auth.css";

export const ForgotPassword: React.FC = () => {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [info, setInfo] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setInfo("");
        try {
            await forgotPassword(email.trim());
            setInfo("If an account with this email exists, we sent a reset link.");
        } catch (err: any) {
            const detail = err.response?.data?.detail;
            setError(
                err.response?.status === 429
                    ? "Too many requests. Try again in a few minutes."
                    : typeof detail === "string"
                      ? detail
                      : "Something went wrong",
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h1 className="auth-title">Reset your password</h1>
                <form onSubmit={handleSubmit}>
                    <Input
                        label="Email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                    {error && <p className="error-message">{error}</p>}
                    {info && (
                        <p style={{ color: "#00ba7c", fontSize: 14, marginBottom: 12 }}>
                            {info}
                        </p>
                    )}
                    <Button type="submit" loading={loading} style={{ width: "100%" }}>
                        Send reset link
                    </Button>
                </form>
                <p className="auth-link">
                    <Link to="/login">Back to sign in</Link>
                </p>
            </div>
        </div>
    );
};
