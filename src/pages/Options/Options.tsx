import React, { useEffect, useState, useRef } from 'react';
import { storage } from '../../services/storage';
import { imageDB } from '../../services/imageDB';
import { generateFileId } from '../../utils/hash';
import './Options.css';

interface ImageItem {
    id: string;
    url: string;
}

export const Options: React.FC = () => {
    const [images, setImages] = useState<ImageItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [dragActive, setDragActive] = useState(false);
    const objectUrls = useRef<string[]>([]);

    useEffect(() => {
        loadImages();
        return () => {
            objectUrls.current.forEach(url => URL.revokeObjectURL(url));
        };
    }, []);

    const loadImages = async () => {
        setLoading(true);
        try {
            const { imageList } = await storage.get(['imageList']);
            const loaded: ImageItem[] = [];

            for (const id of imageList) {
                try {
                    const blob = await imageDB.get(id);
                    if (blob) {
                        const url = URL.createObjectURL(blob);
                        objectUrls.current.push(url);
                        loaded.push({ id, url });
                    }
                } catch (e) {
                    console.error(`Failed to load image ${id}`, e);
                }
            }
            setImages(loaded);
        } catch (e) {
            console.error('Failed to load image list', e);
        } finally {
            setLoading(false);
        }
    };

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const handleDrop = async (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            await handleFiles(e.dataTransfer.files);
        }
    };

    const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            await handleFiles(e.target.files);
        }
    };

    const handleFiles = async (files: FileList) => {
        const newIds: string[] = [];

        // Process sequentially or parallel
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            if (!file.type.startsWith('image/')) continue;

            try {
                const id = await generateFileId(file);
                // Save to DB
                await imageDB.put(id, file);
                newIds.push(id);
            } catch (e) {
                console.error('Error saving file', file.name, e);
            }
        }

        if (newIds.length > 0) {
            // Update storage
            const { imageList } = await storage.get(['imageList']);
            const updatedList = [...imageList, ...newIds];
            // Deduplicate just in case
            const uniqueList = Array.from(new Set(updatedList));

            await storage.set({ imageList: uniqueList });

            // Reload UI
            loadImages();
        }
    };

    const handleDelete = async (id: string) => {
        try {
            await imageDB.delete(id);
            const { imageList } = await storage.get(['imageList']);
            const updatedList = imageList.filter(itemId => itemId !== id);
            await storage.set({ imageList: updatedList });

            // Update local state
            setImages(prev => prev.filter(img => img.id !== id));

            // Revoke URL?
            // objectUrls cleanup happens on unmount or we can find it.
        } catch (e) {
            console.error('Failed to delete image', e);
        }
    };

    return (
        <div className="options-container" onDragEnter={handleDrag}>
            <header>
                <h1>Simple New Tab Options</h1>
            </header>

            <section className="upload-section">
                <div
                    className={`drop-zone ${dragActive ? 'active' : ''}`}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => document.getElementById('file-upload')?.click()}
                >
                    <p>Drag and drop images here or click to upload</p>
                    <input
                        type="file"
                        id="file-upload"
                        multiple
                        accept="image/*"
                        onChange={handleChange}
                        style={{ display: 'none' }}
                    />
                </div>
            </section>

            <section className="images-section">
                <h2>Your Images ({images.length})</h2>
                {loading ? (
                    <div>Loading...</div>
                ) : (
                    <div className="image-grid">
                        {images.map(img => (
                            <div key={img.id} className="image-card">
                                <div
                                    className="image-preview"
                                    style={{ backgroundImage: `url(${img.url})` }}
                                />
                                <button
                                    className="delete-btn"
                                    onClick={() => handleDelete(img.id)}
                                    title="Remove image"
                                >
                                    &times;
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {dragActive && <div className="drag-overlay">Drop files to upload</div>}
        </div>
    );
};
