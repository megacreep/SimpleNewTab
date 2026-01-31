import React, { useEffect, useState, useRef } from 'react';
import { storage } from '../../services/storage';
import { imageDB } from '../../services/imageDB';
import { TasksSidebar } from '../../components/TasksSidebar/TasksSidebar';
import {
    GlobalStyle,
    MainContainer,
    MasonryContainer,
    StyledMasonry,
    MasonryItem,
    EmptyState
} from './NewTab.styles';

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
        <>
            <GlobalStyle />
            <MainContainer>
                <MasonryContainer>
                    {loading ? (
                        <EmptyState>Loading...</EmptyState>
                    ) : images.length === 0 ? (
                        <EmptyState>Add images in options to see them here</EmptyState>
                    ) : (
                        <StyledMasonry
                            breakpointCols={breakpointColumnsObj}
                            className="my-masonry-grid"
                            columnClassName="my-masonry-grid_column"
                        >
                            {images.map(img => (
                                <MasonryItem
                                    key={img.id}
                                    src={img.url}
                                    className="loaded"
                                    alt=""
                                />
                            ))}
                        </StyledMasonry>
                    )}
                </MasonryContainer>
                <TasksSidebar />
            </MainContainer>
        </>
    );
};
