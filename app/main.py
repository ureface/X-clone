import os
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from app.utils.log_redaction import install_log_redaction

from app.api.routes import ai_chats, ai_messages, auth, feed, follows, likes, posts, users, bookmarks, comments, chats, chat_members, messages, notifications

app = FastAPI(
    title="X Clone API",
    description="A social media API built with FastAPI",
    version="1.0.0"
)

install_log_redaction()

origins = [
    "http://localhost:8000",
    "http://127.0.0.1:8000",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs("media", exist_ok=True)

app.mount(
    "/media",
    StaticFiles(directory="media"),
    name="media"
)

app.include_router(
    ai_chats.router,
    prefix="/api/ai-chats",
    tags=["AI Chat"]
)

app.include_router(
    ai_messages.router,
    prefix="/api/ai-messages",
    tags=["AI Message"]
)

app.include_router(
    auth.router,
    prefix="/api/auth",
    tags=["Auth"]
)

app.include_router(
    users.router,
    prefix="/api/users",
    tags=["Users"]
)

app.include_router(
    posts.router,
    prefix="/api/posts",
    tags=["Posts"]
)

app.include_router(
    follows.router,
    prefix="/api/follows",
    tags=["Follows"]
)


app.include_router(
    feed.router,
    prefix="/api/feed",
    tags=["Feed"]
)

app.include_router(
    likes.router,
    prefix="/api",
    tags=["Likes"]
)

app.include_router(
    comments.router,
    prefix="/api",
    tags=["Comments"]
)

app.include_router(
    chats.router,
    prefix="/api/chats",
    tags=["Chats"]
)

app.include_router(
    chat_members.router,
    prefix="/api",
    tags=["Chat Members"]
)

app.include_router(
    messages.router,
    prefix="/api/messages",
    tags=["Messages"]
)

app.include_router(
    notifications.router,
    prefix="/api/notifications",
    tags=["Notifications"]
)

app.include_router(
    bookmarks.router,
    prefix="/api",
    tags=["Bookmarks"]
)

@app.get("/")
def root():
    return {
        "message": "Welcome to X Clone API",
        "docs": "/docs",
        "redoc": "/redoc"
    }

@app.get("/health")
def health_check():
    return {"status": "healthy"}
