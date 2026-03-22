import React from "react";
import "./ImageGrid.css";

interface ImageGridProps {
    images: string[];
    onImageClick: (index: number) => void;
}

export const ImageGrid: React.FC<ImageGridProps> = ({
    images,
    onImageClick,
}) => {
    if (!images || images.length === 0) return null;

    return (
        <div className={`image-grid image-grid--${Math.min(images.length, 4)}`}>
            {images.slice(0, 4).map((src, i) => (
                <div
                    key={i}
                    className="image-grid__cell"
                    onClick={(e) => {
                        e.stopPropagation();
                        onImageClick(i);
                    }}
                >
                    <img
                        src={src}
                        alt={`post image ${i + 1}`}
                        className="image-grid__img"
                    />
                    {i === 3 && images.length > 4 && (
                        <div className="image-grid__more">
                            +{images.length - 4}
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
};
