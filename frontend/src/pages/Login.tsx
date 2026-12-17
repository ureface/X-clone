import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { login } from "../api/auth";
import { useAuth } from "../hooks/useAuth";
import { Input } from "../components/common/Input";
import { Button } from "../components/common/Button";
import "./Auth.css";

export const Login: React.FC = () => {
    const navigate = useNavigate();
    const { login: authLogin } = useAuth();

    const [formData, setFormData] = useState({
        email_or_username: "",
        password: "",
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const response = await login(formData);
            await authLogin(response.access_token);
            navigate("/feed");
        } catch (err: any) {
            const detail = err.response?.data?.detail;
            if (err.response?.status === 403 && detail === "Email not verified") {
                const id = formData.email_or_username.trim();
                navigate("/verify-email", {
                    state: id.includes("@") ? { email: id } : undefined,
                });
                return;
            }
            setError(typeof detail === "string" ? detail : "Login failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h1 className="auth-title">Sign in to X Clone</h1>

                <form onSubmit={handleSubmit}>
                    <Input
                        label="Email or Username"
                        type="text"
                        value={formData.email_or_username}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                email_or_username: e.target.value,
                            })
                        }
                        required
                    />

                    <Input
                        label="Password"
                        type="password"
                        value={formData.password}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                password: e.target.value,
                            })
                        }
                        required
                    />

                    {error && <p className="error-message">{error}</p>}

                    <Button
                        type="submit"
                        loading={loading}
                        style={{ width: "100%" }}
                    >
                        Sign in
                    </Button>
                </form>

                <p className="auth-link">
                    <Link to="/forgot-password">Forgot password?</Link>
                </p>

                <p className="auth-link">
                    Don't have an account? <Link to="/register">Sign up</Link>
                </p>
            </div>
        </div>
    );
};
