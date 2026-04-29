# 𝕏 Clone

A full-stack social media app inspired by X (Twitter), built with FastAPI and React.

---

## Features

- **Auth** — Register, login with JWT, protected routes
- **Posts** — Create, delete, search posts (280 char limit)
- **Feed** — Personalized feed from followed users
- **Follows** — Follow/unfollow users, view followers & following lists
- **Likes** — Like and unlike posts
- **Retweets** — Retweet and un-retweet posts
- **Comments** — Add and delete comments on posts
- **Bookmarks** — Save and manage bookmarked posts
- **Profiles** — View user profiles with stats, upload avatar
- **Search** — Search users and posts
- **Chat** — Private conversations with message history and chat participants
- **Notifications** — Real-time-style notifications for likes, follows, comments, and messages

---

## Stack

**Backend** — FastAPI, SQLAlchemy 2.0, Alembic, Pydantic v2, python-jose + passlib, SQLite

**Frontend** — React 18, TypeScript, React Router v6, Axios

---

## Project Structure

```
x-clone/
├── app/
│   ├── api/
│   │   ├── dependencies.py         # get_current_user, get_current_user_optional
│   │   └── routes/
│   │       ├── auth.py             # /register, /login
│   │       ├── users.py            # profiles, avatar upload, search
│   │       ├── posts.py            # CRUD, retweets, search
│   │       ├── feed.py             # personalized feed
│   │       ├── follows.py          # follow/unfollow, followers/following lists
│   │       ├── likes.py            # like/unlike
│   │       ├── bookmarks.py        # bookmark/unbookmark, list bookmarks
│   │       ├── comments.py         # create/delete/list comments
│   │       ├── chats.py            # create/list chats (conversations)
│   │       ├── chat_members.py     # manage chat participants
│   │       ├── messages.py         # send/list/delete messages
│   │       └── notifications.py    # user notifications
│   ├── core/
│   │   ├── config.py               # pydantic-settings, reads .env
│   │   ├── database.py             # engine, SessionLocal, Base, get_db
│   │   └── security.py             # JWT encode/decode, bcrypt
│   ├── crud/                       # one file per model, pure DB logic
│   ├── models/                     # SQLAlchemy ORM models
│   ├── schemas/                    # Pydantic request/response schemas
│   ├── utils/
│   │   └── exceptions.py           # NotFoundException, ForbiddenException, etc.
│   └── main.py                     # app factory, CORS, router registration
├── alembic/
│   └── versions/                   # migration history
├── frontend/
│   └── src/
│       ├── api/
│       │   ├── client.ts           # axios instance + auth/401 interceptors
│       │   ├── auth.ts
│       │   ├── users.ts
│       │   ├── posts.ts
│       │   ├── feed.ts
│       │   ├── follows.ts
│       │   ├── likes.ts
│       │   ├── bookmarks.ts
│       │   ├── comments.ts
│       │   ├── chats.ts            # chat API calls
│       │   ├── notifications.ts    # notifications API
│       │   └── search.ts
│       ├── components/
│       │   ├── common/             # Button, Input, Loading, ErrorMessage
│       │   ├── layout/             # Navbar
│       │   └── post/               # PostCard, PostList, CreatePost, CommentSection
│       ├── contexts/
│       │   └── AuthContext.tsx     # global auth state + login/logout/refreshUser
│       ├── hooks/                  # useAuth, usePosts, useUsers
│       ├── pages/                  # Feed, Profile, Search, Bookmarks, PostDetail, Login, Register
│       ├── types/index.ts          # shared TypeScript interfaces
│       └── utils/                  # formatDate, constants
├── run.py
├── requirements.txt
└── alembic.ini
```

---

## Getting Started

### Backend

**Linux/macOS**
```bash
git clone https://github.com/your-username/x-clone.git
cd x-clone

python3 -m venv venv
source venv/bin/activate

pip install -r requirements.txt

cp .env.example .env

alembic upgrade head
python run.py
```

**Windows**
```bash
git clone https://github.com/your-username/x-clone.git
cd x-clone

python -m venv venv
venv\Scripts\activate

pip install -r requirements.txt

copy .env.example .env

alembic upgrade head
python run.py
```

API docs available at `http://localhost:8000/docs`

### Frontend

```bash
cd frontend
npm install
npm start
```

App runs at `http://localhost:3000`

---

## Environment Variables

Create a `.env` file in the project root:

```env
DATABASE_URL=sqlite:///./app.db
SECRET_KEY=change-this-to-something-secure
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

---

## Design Notes

- **Retweets** are stored as regular posts with an `original_post_id` self-referential FK — no separate table needed
- **Two auth dependencies** — `get_current_user` (hard require) and `get_current_user_optional` (for public endpoints that show extra info when logged in)
- **Avatar files** are saved to `/media` and served as static files
- **Axios interceptor** auto-attaches the JWT token and redirects to `/login` on 401
