import React, { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { verifyEmail, resendCode } from "../api/auth";
import { Input } from "../components/common/Input";
import { Button } from "../components/common/Button";
import "./Auth.css";
import "./VerifyEmail.css";

const CODE_LENGTH = 6;
const RESEND_COOLDOWN = 60;

const errorText = (err: any, fallback: string): string => {
    const detail = err?.response?.data?.detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail)) return detail.map((d: any) => d.msg).join(", ");
    return fallback;
};

export const VerifyEmail: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const stateEmail = (location.state as { email?: string } | null)?.email ?? "";

    const [email, setEmail] = useState(stateEmail);
    const [digits, setDigits] = useState<string[]>(Array(CODE_LENGTH).fill(""));
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [info, setInfo] = useState("");
    const [cooldown, setCooldown] = useState(0);
    const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

    useEffect(() => {
        if (stateEmail) inputsRef.current[0]?.focus();
    }, [stateEmail]);

    useEffect(() => {
        if (cooldown <= 0) return;
        const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
        return () => clearTimeout(t);
    }, [cooldown]);

    const submit = async (code: string) => {
        if (!email.trim()) {
            setError("Enter your email first");
            return;
        }
        setLoading(true);
        setError("");
        setInfo("");
        try {
            await verifyEmail(email.trim(), code);
            setInfo("✅ Email verified! Redirecting to login...");
            setTimeout(() => navigate("/login"), 1500);
        } catch (err: any) {
            setError(errorText(err, "Verification failed"));
            setDigits(Array(CODE_LENGTH).fill(""));
            inputsRef.current[0]?.focus();
        } finally {
            setLoading(false);
        }
    };

    const fillFrom = (start: number, raw: string) => {
        const chars = raw.replace(/\D/g, "").split("");
        if (chars.length === 0) return;
        const next = [...digits];
        chars.forEach((ch, k) => {
            if (start + k < CODE_LENGTH) next[start + k] = ch;
        });
        setDigits(next);
        inputsRef.current[Math.min(start + chars.length, CODE_LENGTH - 1)]?.focus();
        if (next.every((d) => d !== "")) submit(next.join(""));
    };

    const handleChange = (i: number, value: string) => {
        const clean = value.replace(/\D/g, "");
        if (clean === "") {
            const next = [...digits];
            next[i] = "";
            setDigits(next);
            return;
        }
        fillFrom(i, clean);
    };

    const handleKeyDown = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Backspace" && digits[i] === "" && i > 0) {
            const next = [...digits];
            next[i - 1] = "";
            setDigits(next);
            inputsRef.current[i - 1]?.focus();
        } else if (e.key === "ArrowLeft" && i > 0) {
            inputsRef.current[i - 1]?.focus();
        } else if (e.key === "ArrowRight" && i < CODE_LENGTH - 1) {
            inputsRef.current[i + 1]?.focus();
        }
    };

    const handlePaste = (i: number, e: React.ClipboardEvent<HTMLInputElement>) => {
        e.preventDefault();
        const text = e.clipboardData.getData("text");
        fillFrom(text.replace(/\D/g, "").length >= CODE_LENGTH ? 0 : i, text);
    };

    const handleResend = async () => {
        if (!email.trim() || cooldown > 0) return;
        setError("");
        setInfo("");
        try {
            await resendCode(email.trim());
            setInfo("If the account exists, a new code was sent.");
            setCooldown(RESEND_COOLDOWN);
        } catch (err: any) {
            setError(errorText(err, "Couldn't resend the code"));
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const code = digits.join("");
        if (code.length === CODE_LENGTH) submit(code);
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h1 className="auth-title">Verify your email</h1>
                <p className="otp-subtitle">
                    {stateEmail
                        ? `We sent a 6-digit code to ${stateEmail}`
                        : "Enter your email and the 6-digit code we sent you"}
                </p>

                <form onSubmit={handleSubmit}>
                    {!stateEmail && (
                        <Input
                            label="Email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    )}

                    <div className="otp-row">
                        {digits.map((d, i) => (
                            <input
                                key={i}
                                ref={(el) => {
                                    inputsRef.current[i] = el;
                                }}
                                className={`otp-input ${d ? "otp-input--filled" : ""} ${error ? "otp-input--error" : ""}`}
                                type="text"
                                inputMode="numeric"
                                autoComplete={i === 0 ? "one-time-code" : "off"}
                                value={d}
                                disabled={loading}
                                onChange={(e) => handleChange(i, e.target.value)}
                                onKeyDown={(e) => handleKeyDown(i, e)}
                                onPaste={(e) => handlePaste(i, e)}
                                onFocus={(e) => e.target.select()}
                                aria-label={`Digit ${i + 1}`}
                            />
                        ))}
                    </div>

                    {error && <p className="error-message">{error}</p>}
                    {info && <p className="otp-info">{info}</p>}

                    <Button
                        type="submit"
                        loading={loading}
                        disabled={digits.some((d) => d === "")}
                        style={{ width: "100%" }}
                    >
                        Verify
                    </Button>
                </form>

                <p className="auth-link">
                    Didn't get a code?{" "}
                    <button
                        type="button"
                        className="otp-resend"
                        onClick={handleResend}
                        disabled={cooldown > 0 || !email.trim()}
                    >
                        {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend"}
                    </button>
                </p>
                <p className="auth-link">
                    <Link to="/login">Back to sign in</Link>
                </p>
            </div>
        </div>
    );
};
