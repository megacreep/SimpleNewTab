export interface StorageSchema {
    imageList: string[];
    tasksSidebarExpanded: boolean;
    tasksCache: {
        timestamp: number;
        data: any; // Using any for tasks data structure for now, can be strict typed later
    } | null;
}

const defaultValues: StorageSchema = {
    imageList: [],
    tasksSidebarExpanded: false,
    tasksCache: null,
};

export const storage = {
    get<K extends keyof StorageSchema>(keys: K[]): Promise<Pick<StorageSchema, K>> {
        return new Promise((resolve) => {
            chrome.storage.local.get(keys, (result) => {
                // Merge with defaults to ensure values exist
                const resultWithDefaults = { ...result };
                keys.forEach(key => {
                    if (resultWithDefaults[key] === undefined) {
                        resultWithDefaults[key] = defaultValues[key];
                    }
                });
                resolve(resultWithDefaults as Pick<StorageSchema, K>);
            });
        });
    },

    set(items: Partial<StorageSchema>): Promise<void> {
        return new Promise((resolve) => {
            chrome.storage.local.set(items, () => {
                resolve();
            });
        });
    },

    getAll(): Promise<StorageSchema> {
        return new Promise((resolve) => {
            chrome.storage.local.get(null, (result) => {
                resolve({ ...defaultValues, ...result });
            });
        });
    }
};
