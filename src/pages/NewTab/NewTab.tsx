import React, { useEffect, useState, useRef } from 'react';
import Masonry from 'react-masonry-css';
import { storage } from '../../services/storage';
import { imageDB } from '../../services/imageDB';
import { TasksSidebar } from '../../components/TasksSidebar/TasksSidebar';

const MAX_COLUMNS = 5;
const MAX_IMAGES_PER_COLUMN = 8;
const MAX_TOTAL_IMAGES = MAX_COLUMNS * MAX_IMAGES_PER_COLUMN;

interface ImageItem {
    id: string;
    url: string;
}

export const NewTab: React.FC = () => {
    const [images, setImages] = useState<ImageItem[]>([]);
    const [loading, setLoading] = useState(true);
    // Store object URLs to revoke them on unmount
    const objectUrls = useRef<string[]>([]);

    useEffect(() => {
        loadImages();
        return () => {
            // Cleanup object URLs
            objectUrls.current.forEach(url => URL.revokeObjectURL(url));
        };
    }, []);

    const shuffleArray = <T,>(array: T[]): T[] => {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    };

    const loadImages = async () => {
        try {
            const { imageList } = await storage.get(['imageList']);

            if (!imageList || imageList.length === 0) {
                setLoading(false);
                return;
            }

            const shuffledIds = shuffleArray(imageList).slice(0, MAX_TOTAL_IMAGES);
            const loadedImages: ImageItem[] = [];

            // Load images one by one or in parallel? Parallel is faster.
            await Promise.all(shuffledIds.map(async (id) => {
                try {
                    const blob = await imageDB.get(id);
                    if (blob) {
                        const url = URL.createObjectURL(blob);
                        objectUrls.current.push(url);
                        loadedImages.push({ id, url });
                    }
                } catch (e) {
                    console.error(`Failed to load image ${id}`, e);
                }
            }));

            // We might want to shuffle again or keep order? Promise.all order is preserved for input array order iteration?
            // No, Promise.all returns array in order of input promises.
            // So they are random.

            setImages(loadedImages);
        } catch (e) {
            console.error('Failed to load images', e);
        } finally {
            setLoading(false);
        }
    };

    const breakpointColumnsObj = {
        default: 5,
        1400: 4,
        1100: 3,
        800: 2,
        500: 1
    };

    return (
        <div className="flex h-screen w-full relative bg-[#1a1a1a] overflow-hidden">
            <div className="flex-1 p-1 h-full overflow-y-hidden box-border">
                {loading ? (
                    <div className="flex items-center justify-center h-full text-white/50 text-lg font-sans">Loading...</div>
                ) : images.length === 0 ? (
                    <div className="flex items-center justify-center h-full text-white/50 text-lg font-sans">Add images in options to see them here</div>
                ) : (
                    <Masonry
                        breakpointCols={breakpointColumnsObj}
                        className="flex -ml-1 w-auto"
                        columnClassName="pl-1 bg-clip-padding"
                    >
                        {images.map(img => (
                            <img
                                key={img.id}
                                src={img.url}
                                className="mb-1 block w-full rounded opacity-100 transition-opacity duration-300 ease-in-out"
                                alt=""
                            />
                        ))}
                    </Masonry>
                )}
            </div>
            <TasksSidebar />
        </div>
    );
};
