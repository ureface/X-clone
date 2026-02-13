import React, { createContext, useState, useEffect, ReactNode } from "react";
import { UserProfile } from "../types";
import { getCurrentUser } from "../api/users";

interface AuthContextType {
    user: UserProfile | null;
    loading: boolean;
    login: (token: string) => Promise<void>;
    logout: () => void;
    refreshUser: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(
    undefined,
);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
    children,
}) => {
    const [user, setUser] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem("access_token");
        if (token) {
            fetchUser();
        } else {
            setLoading(false);
        }
    }, []);

    const fetchUser = async () => {
        try {
            const userData = await getCurrentUser();
            setUser(userData);
        } catch (error) {
            console.error("Failed to fetch user:", error);
            localStorage.removeItem("access_token");
        } finally {
            setLoading(false);
        }
    };

    const login = async (token: string) => {
        localStorage.setItem("access_token", token);
        await fetchUser();
    };

    const logout = () => {
        localStorage.removeItem("access_token");
        setUser(null);
    };

    const refreshUser = async () => {
        await fetchUser();
    };

    return (
        <AuthContext.Provider
            value={{ user, loading, login, logout, refreshUser }}
        >
            {children}
        </AuthContext.Provider>
    );
};
