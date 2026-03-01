import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { Button } from "../common/Button";
import "./Navbar.css";

export const Navbar: React.FC = () => {
    const { user, logout } = useAuth();

    return (
        <nav className="navbar">
            <div className="navbar-content">
                <Link to="/feed" className="logo">
                    𝕏
                </Link>

                <div className="nav-links">
                    {user ? (
                        <>
                            <Link to="/feed" className="nav-link">
                                Home
                            </Link>
                            <Link to="/search" className="nav-link">
                                Search
                            </Link>
                            <Link to="/bookmarks" className="nav-link">
                                Bookmarks
                            </Link>
                            <Link
                                to={`/profile/${user.username}`}
                                className="nav-link"
                            >
                                Profile
                            </Link>
                            <Button variant="secondary" onClick={logout}>
                                Logout
                            </Button>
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
