import React from "react";
import "./Input.css";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
}

export const Input: React.FC<InputProps> = ({ label, error, ...props }) => {
    return (
        <div className="input-container">
            {label && <label className="input-label">{label}</label>}
            <input
                className={`input ${error ? "input-error" : ""}`}
                {...props}
            />
            {error && <span className="error-message">{error}</span>}
        </div>
    );
};
