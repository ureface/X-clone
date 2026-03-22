import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getPost } from "../api/posts";
import { PostResponse } from "../types";
import { ImageLightbox } from "../components/post/ImageLightbox";
import { Loading } from "../components/common/Loading";

export const PostPhoto: React.FC = () => {
    const { postId, index } = useParams<{ postId: string; index: string }>();
    const navigate = useNavigate();
    const [post, setPost] = useState<PostResponse | null>(null);
    const [loading, setLoading] = useState(true);

    const currentIndex = Math.max(0, parseInt(index ?? "0"));
    const displayPost = post?.original_post ?? post;
    const images = displayPost ? ((displayPost as any).images ?? []) : [];

    useEffect(() => {
        const fetchPost = async () => {
            try {
                const data = await getPost(Number(postId));
                setPost(data);
            } finally {
                setLoading(false);
            }
        };
        fetchPost();
    }, [postId]);

    if (loading) return <Loading />;
    if (!post || images.length === 0) {
        navigate(-1);
        return null;
    }

    const goTo = (i: number) =>
        navigate(`/posts/${postId}/photo/${i}`, { replace: true });

    return (
        <ImageLightbox
            images={images}
            currentIndex={currentIndex}
            post={post}
            onClose={() => navigate(-1)}
            onPrev={() => goTo(currentIndex - 1)}
            onNext={() => goTo(currentIndex + 1)}
        />
    );
};
