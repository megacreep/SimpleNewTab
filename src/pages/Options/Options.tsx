import React, { useEffect, useState, useRef } from 'react';
import { storage } from '../../services/storage';
import { imageDB } from '../../services/imageDB';
import { generateFileId } from '../../utils/hash';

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
        <div className="max-w-7xl mx-auto p-5 relative min-h-screen bg-neutral-100 text-[#333] font-sans" onDragEnter={handleDrag}>
            <header className="mb-8 border-b border-gray-200 pb-2.5">
                <h1 className="text-2xl font-medium">Simple New Tab Options</h1>
            </header>

            <section className="mb-8">
                <div
                    className={`border-2 border-dashed rounded-lg p-10 text-center cursor-pointer transition-all duration-200 ease-in-out bg-white ${dragActive ? 'border-blue-500 bg-blue-50 text-blue-500' : 'border-gray-300 text-gray-600 hover:border-blue-500 hover:bg-blue-50 hover:text-blue-500'}`}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => document.getElementById('file-upload')?.click()}
                >
                    <p className="text-base m-0">Drag and drop images here or click to upload</p>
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
                <h2 className="text-xl font-medium mb-4">Your Images ({images.length})</h2>
                {loading ? (
                    <div>Loading...</div>
                ) : (
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-4">
                        {images.map(img => (
                            <div key={img.id} className="relative aspect-video rounded overflow-hidden shadow bg-gray-200 group">
                                <div
                                    className="w-full h-full bg-cover bg-center"
                                    style={{ backgroundImage: `url(${img.url})` }}
                                />
                                <button
                                    className="absolute top-1 right-1 w-6 h-6 bg-black/60 text-white border-none rounded-full cursor-pointer flex items-center justify-center text-lg leading-none opacity-0 transition-opacity group-hover:opacity-100 hover:bg-red-600/80"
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

            {dragActive && (
                <div className="absolute inset-0 bg-blue-500/90 text-white flex items-center justify-center text-2xl z-50 pointer-events-none">
                    Drop files to upload
                </div>
            )}
        </div>
    );
};
