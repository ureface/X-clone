import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { useAuth } from "./hooks/useAuth";
import { Navbar } from "./components/layout/Navbar";
import { Login } from "./pages/Login";
import { Register } from "./pages/Register";
import { Feed } from "./pages/Feed";
import { Search } from "./pages/Search";
import { Profile } from "./pages/Profile";
import { Bookmarks } from "./pages/Bookmarks";
import { PostDetail } from "./pages/PostDetail";
import { Loading } from "./components/common/Loading";

const PrivateRoute: React.FC<{ children: React.ReactNode }> = ({
    children,
}) => {
    const { user, loading } = useAuth();
    if (loading) return <Loading />;
    return user ? <>{children}</> : <Navigate to="/login" />;
};

const AppRoutes: React.FC = () => {
    return (
        <BrowserRouter>
            <Navbar />
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route
                    path="/feed"
                    element={
                        <PrivateRoute>
                            <Feed />
                        </PrivateRoute>
                    }
                />
                <Route
                    path="/search"
                    element={
                        <PrivateRoute>
                            <Search />
                        </PrivateRoute>
                    }
                />
                <Route
                    path="/profile/:username"
                    element={
                        <PrivateRoute>
                            <Profile />
                        </PrivateRoute>
                    }
                />
                <Route
                    path="/bookmarks"
                    element={
                        <PrivateRoute>
                            <Bookmarks />
                        </PrivateRoute>
                    }
                />
                <Route
                    path="/posts/:postId"
                    element={
                        <PrivateRoute>
                            <PostDetail />
                        </PrivateRoute>
                    }
                />
                <Route path="/" element={<Navigate to="/feed" />} />
            </Routes>
        </BrowserRouter>
    );
};

const App: React.FC = () => {
    return (
        <AuthProvider>
            <AppRoutes />
        </AuthProvider>
    );
};

export default App;
