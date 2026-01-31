import { storage } from './storage';

export interface GoogleTask {
    id: string;
    title: string;
    status: string; // 'needsAction' | 'completed'
    due?: string;
    [key: string]: any;
}

export interface GoogleTaskList {
    id: string;
    title: string;
    updated: string;
    tasks?: GoogleTask[];
}

export interface TasksData {
    items: GoogleTaskList[];
}

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export const googleTasks = {
    // Get auth token
    async getAuthToken(interactive: boolean): Promise<string> {
        return new Promise((resolve, reject) => {
            chrome.identity.getAuthToken({ interactive }, (token) => {
                if (chrome.runtime.lastError || !token) {
                    reject(new Error(chrome.runtime.lastError?.message || 'No token'));
                } else {
                    resolve(token as string);
                }
            });
        });
    },

    async removeCachedAuthToken(token: string): Promise<void> {
        return new Promise((resolve) => {
            chrome.identity.removeCachedAuthToken({ token }, () => {
                resolve();
            });
        });
    },

    async fetchTaskLists(token: string): Promise<GoogleTaskList[]> {
        const response = await fetch('https://tasks.googleapis.com/tasks/v1/users/@me/lists', {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!response.ok) {
            if (response.status === 401) throw new Error('AUTH_ERROR');
            throw new Error(`Failed to fetch task lists: ${response.status}`);
        }

        const data = await response.json();
        return data.items || [];
    },

    async fetchTasks(token: string, listId: string): Promise<GoogleTask[]> {
        const url = `https://tasks.googleapis.com/tasks/v1/lists/${encodeURIComponent(listId)}/tasks?showCompleted=false&showHidden=false`;
        const response = await fetch(url, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!response.ok) {
            if (response.status === 401) throw new Error('AUTH_ERROR');
            throw new Error(`Failed to fetch tasks: ${response.status}`);
        }

        const data = await response.json();
        return data.items || [];
    },

    isCacheValid(cache: any): boolean {
        if (!cache || !cache.timestamp) return false;
        return (Date.now() - cache.timestamp) < CACHE_DURATION;
    },

    async getAllTasks(forceRefresh = false) {
        // Try cache first
        const { tasksCache } = await storage.get(['tasksCache']);

        if (!forceRefresh && this.isCacheValid(tasksCache)) {
            return { data: tasksCache?.data as GoogleTaskList[], fromCache: true };
        }

        try {
            const token = await this.getAuthToken(false);
            const lists = await this.fetchTaskLists(token);

            const listsWithTasks: GoogleTaskList[] = await Promise.all(
                lists.map(async (list) => {
                    const tasks = await this.fetchTasks(token, list.id);
                    return { ...list, tasks };
                })
            );

            // Save to cache
            await storage.set({
                tasksCache: {
                    timestamp: Date.now(),
                    data: listsWithTasks
                }
            });

            return { data: listsWithTasks, fromCache: false };

        } catch (error: any) {
            if (tasksCache && tasksCache.data) {
                console.log('Using cached tasks due to error:', error.message);
                return { data: tasksCache.data as GoogleTaskList[], fromCache: true, error: error.message };
            }
            throw error;
        }
    },

    async isAuthenticated(): Promise<boolean> {
        try {
            await this.getAuthToken(false);
            return true;
        } catch {
            return false;
        }
    },

    async signIn(): Promise<string> {
        return this.getAuthToken(true);
    },

    async signOut(): Promise<void> {
        try {
            const token = await this.getAuthToken(false);
            await this.removeCachedAuthToken(token);
            await storage.set({ tasksCache: null });
        } catch (e) {
            // Ignore errors if token not found etc
        }
    }
};
