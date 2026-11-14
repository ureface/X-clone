export interface UserBase {
    email: string;
    username: string;
    full_name: string | null;
    bio: string | null;
}

export interface UserCreate extends UserBase {
    password: string;
}

export interface UserResponse extends UserBase {
    id: number;
    is_active: boolean;
    created_at: string;
    profile_image_url?: string | null;
}

export interface UserProfile extends UserResponse {
    followers_count: number;
    following_count: number;
    posts_count: number;
    is_following: boolean;
}

export interface UserUpdate {
    full_name?: string | null;
    bio?: string | null;
    password?: string | null;
}

export interface Token {
    access_token: string;
    token_type: string;
}

export interface LoginRequest {
    email_or_username: string;
    password: string;
}

export interface PostCreate {
    content: string;
}

export interface PostResponse {
    id: number;
    content: string;
    author_id: number;
    images: string[];
    author: UserResponse;
    likes_count: number;
    is_liked: boolean;
    is_retweeted_by_me?: boolean;
    is_bookmarked?: boolean;
    created_at: string;

    original_post_id?: number | null;
    original_post?: PostResponse | null;
}

export interface FollowResponse {
    id: number;
    follower_id: number;
    followed_id: number;
    created_at: string;
}

export interface FollowersResponse {
    followers: UserResponse[];
    count: number;
}

export interface FollowingResponse {
    following: UserResponse[];
    count: number;
}

export interface CommentResponse {
    id: number;
    content: string;
    post_id: number;
    author_id: number;
    author: UserResponse;
    created_at: string;
}
