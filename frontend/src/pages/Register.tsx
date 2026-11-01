import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { register } from "../api/auth";
import { Input } from "../components/common/Input";
import { Button } from "../components/common/Button";
import "./Auth.css";

export const Register: React.FC = () => {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: "",
        username: "",
        password: "",
        full_name: "",
        bio: "",
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            await register(formData);
            navigate("/verify-email", { state: { email: formData.email } });
        } catch (err: any) {
            const detail = err.response?.data?.detail;

            if (Array.isArray(detail)) {
                setError(detail.map((e) => e.msg).join(", "));
            } else if (typeof detail === "string") {
                setError(detail);
            } else {
                setError("Registration failed");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h1 className="auth-title">Create your account</h1>

                <form onSubmit={handleSubmit}>
                    <Input
                        label="Email"
                        type="email"
                        value={formData.email}
                        onChange={(e) =>
                            setFormData({ ...formData, email: e.target.value })
                        }
                        required
                    />

                    <Input
                        label="Username"
                        type="text"
                        value={formData.username}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                username: e.target.value,
                            })
                        }
                        required
                    />

                    <Input
                        label="Full Name"
                        type="text"
                        value={formData.full_name}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                full_name: e.target.value,
                            })
                        }
                    />

                    <Input
                        label="Bio"
                        type="text"
                        value={formData.bio}
                        onChange={(e) =>
                            setFormData({ ...formData, bio: e.target.value })
                        }
                        maxLength={160}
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
                        maxLength={72}
                    />

                    {error && <p className="error-message">{error}</p>}

                    <Button
                        type="submit"
                        loading={loading}
                        style={{ width: "100%" }}
                    >
                        Sign up
                    </Button>
                </form>

                <p className="auth-link">
                    Already have an account? <Link to="/login">Sign in</Link>
                </p>
            </div>
        </div>
    );
};
