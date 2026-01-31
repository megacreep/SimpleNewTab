import { openDB } from 'idb';
import type { DBSchema, IDBPDatabase } from 'idb';

interface SimpleNewTabDB extends DBSchema {
    images: {
        key: string;
        value: Blob;
    };
}

const DB_NAME = 'SimpleNewTabDB';
const STORE_NAME = 'images';

let dbPromise: Promise<IDBPDatabase<SimpleNewTabDB>>;

function getDbPromise() {
    if (!dbPromise) {
        dbPromise = openDB<SimpleNewTabDB>(DB_NAME, 1, {
            upgrade(db) {
                if (!db.objectStoreNames.contains(STORE_NAME)) {
                    db.createObjectStore(STORE_NAME);
                }
            },
        });
    }
    return dbPromise;
}

export const imageDB = {
    async get(id: string): Promise<Blob | undefined> {
        const db = await getDbPromise();
        return db.get(STORE_NAME, id);
    },

    async put(id: string, blob: Blob): Promise<string> {
        const db = await getDbPromise();
        return db.put(STORE_NAME, blob, id);
    },

    async delete(id: string): Promise<void> {
        const db = await getDbPromise();
        return db.delete(STORE_NAME, id);
    },
};
