import React, { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import "./Navbar.css";

export const Navbar: React.FC = () => {
    const { user, logout } = useAuth();
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (
                menuRef.current &&
                !menuRef.current.contains(e.target as Node)
            ) {
                setMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () =>
            document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <nav className="navbar">
            <div className="navbar-content">
                <Link to="/feed" className="logo">
                    𝕏
                </Link>
                <div className="nav-links">
                    {user ? (
                        <>
                            <div className="dot-menu" ref={menuRef}>
                                <button
                                    className="dot-menu__trigger"
                                    onClick={() => setMenuOpen((prev) => !prev)}
                                    aria-label="More options"
                                >
                                    ⋮
                                </button>
                                {menuOpen && (
                                    <div className="dot-menu__dropdown">
                                        <button
                                            className="dot-menu__item dot-menu__item--danger"
                                            onClick={() => {
                                                logout();
                                                setMenuOpen(false);
                                            }}
                                        >
                                            Logout
                                        </button>
                                    </div>
                                )}
                            </div>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="nav-link">
                                Login
                            </Link>
                            <Link to="/register" className="nav-link">
                                Register
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};
