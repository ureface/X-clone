import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { useAuth } from "./hooks/useAuth";
import { Navbar } from "./components/layout/Navbar";
import { Sidebar } from "./components/layout/Sidebar";
import { RightSidebar } from "./components/layout/RightSidebar";

import { Login } from "./pages/Login";
import { Register } from "./pages/Register";
import { ForgotPassword } from "./pages/ForgotPassword";
import { VerifyEmail } from "./pages/VerifyEmail";
import { ConfirmEmailChange } from "./pages/ConfirmEmailChange";
import { Feed } from "./pages/Feed";
import { Search } from "./pages/Search";
import { Profile } from "./pages/Profile";
import { Chats } from "./pages/Chats";
import { AIChat } from "./pages/AIChat";
import { Bookmarks } from "./pages/Bookmarks";
import { PostDetail } from "./pages/PostDetail";
import { PostPhoto } from "./pages/PostPhoto";
import { Loading } from "./components/common/Loading";
import { ResetPassword } from "./pages/ResetPassword";
import { Notifications } from "./pages/Notifications";
import { Settings } from "./pages/Settings";

const PrivateRoute: React.FC<{ children: React.ReactNode }> = ({
    children,
}) => {
    const { user, loading } = useAuth();
    if (loading) return <Loading />;
    return user ? <>{children}</> : <Navigate to="/login" />;
};

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user } = useAuth();
    return (
        <div style={{ display: "flex" }}>
            {user && <Sidebar />}
            <div
                style={{
                    marginLeft: user ? "clamp(0px, 260px, 260px)" : 0,
                    marginRight: user ? "clamp(0px, 300px, 300px)" : 0,
                    flex: 1,
                    display: "flex",
                    justifyContent: "center",
                    minWidth: 0,
                }}
                className={user ? "main-content" : ""}
            >
                {children}
            </div>
            {user && <RightSidebar />}
            <style>{`
                @media (max-width: 1023px) {
                    .main-content {
                        margin-left: 0 !important;
                        margin-right: 0 !important;
                    }
                }
                @media (min-width: 768px) and (max-width: 1023px) {
                    .main-content {
                        margin-right: 0 !important;
                    }
                }
            `}</style>
        </div>
    );
};

const AppRoutes: React.FC = () => {
    return (
        <BrowserRouter>
            <Navbar />
            <Layout>
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/verify-email" element={<VerifyEmail />} />
                    <Route path="/email-verify" element={<ConfirmEmailChange />} />
                    <Route
                        path="/feed"
                        element={
                            <PrivateRoute>
                                <Feed />
                            </PrivateRoute>
                        }
                    />
                    <Route path="/reset-password" element={<ResetPassword />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    <Route
                        path="/search"
                        element={
                            <PrivateRoute>
                                <Search />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/settings"
                        element={
                            <PrivateRoute>
                                <Settings />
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
                        path="/chats"
                        element={
                            <PrivateRoute>
                                <Chats />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/ai-chat"
                        element={
                            <PrivateRoute>
                                <AIChat />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/notifications"
                        element={
                            <PrivateRoute>
                                <Notifications />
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
                    <Route
                        path="/posts/:postId/photo/:index"
                        element={
                            <PrivateRoute>
                                <PostPhoto />
                            </PrivateRoute>
                        }
                    />
                    <Route path="/" element={<Navigate to="/feed" />} />
                </Routes>
            </Layout>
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
