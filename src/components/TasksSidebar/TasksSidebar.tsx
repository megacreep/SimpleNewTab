import React, { useEffect, useState } from 'react';
import { googleTasks } from '../../services/googleTasks';
import type { GoogleTaskList } from '../../services/googleTasks';
import { storage } from '../../services/storage';

interface TasksSidebarProps {
    initialExpanded?: boolean;
}

export const TasksSidebar: React.FC<TasksSidebarProps> = () => {
    const [expanded, setExpanded] = useState(false);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [data, setData] = useState<GoogleTaskList[] | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [collapsedLists, setCollapsedLists] = useState<Record<string, boolean>>({});

    // Initialize state
    useEffect(() => {
        storage.get(['tasksSidebarExpanded']).then(({ tasksSidebarExpanded }) => {
            setExpanded(tasksSidebarExpanded);
        });

        checkAuth();
    }, []);

    const checkAuth = async () => {
        const isAuth = await googleTasks.isAuthenticated();
        setIsAuthenticated(isAuth);
        if (isAuth) {
            loadTasks();
        }
    };

    const loadTasks = async (forceRefresh = false) => {
        setLoading(true);
        setError(null);
        try {
            const result = await googleTasks.getAllTasks(forceRefresh);
            setData(result.data);
            if (result.error) {
                // If we have cached data but an error occurred, we show data but maybe log error
                // The service returns { data, fromCache, error } in that case
                console.error("Using cached data due to error:", result.error);
            }
        } catch (err: any) {
            if (err.message === 'AUTH_ERROR') {
                setIsAuthenticated(false);
            } else {
                setError(err.message || 'Failed to load tasks');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleToggle = () => {
        const newState = !expanded;
        setExpanded(newState);
        storage.set({ tasksSidebarExpanded: newState });
    };

    const handleSignIn = async () => {
        setLoading(true);
        try {
            await googleTasks.signIn();
            setIsAuthenticated(true);
            await loadTasks();
        } catch (err: any) {
            setError('Failed to sign in. Please try again.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const toggleList = (listId: string) => {
        setCollapsedLists(prev => ({
            ...prev,
            [listId]: !prev[listId]
        }));
    };

    return (
        <div className={`relative h-full bg-[#2d2d2d]/95 text-white font-sans z-[1000] flex flex-col overflow-hidden shrink-0 transition-[width] duration-300 ease-out ${expanded ? 'w-80' : 'w-6'}`}>
            <button
                className="absolute left-0 top-0 w-6 min-w-[24px] h-full bg-[#2d2d2d]/95 border-none text-white/60 cursor-pointer flex items-center justify-center text-xs transition-colors shadow-[-2px_0_8px_rgba(0,0,0,0.15)] z-10 hover:bg-black/80 hover:text-white/90"
                onClick={handleToggle}
                title="Toggle Tasks"
            >
                {expanded ? '\u276F' : '\u276E'}
            </button>

            <div className={`py-5 pr-5 pl-[34px] border-b border-white/10 text-lg font-semibold flex items-center gap-2.5 whitespace-nowrap transition-opacity duration-200 ${expanded ? 'opacity-100 visible delay-100' : 'opacity-0 invisible'}`}>
                <svg className="w-6 h-6 opacity-90" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                </svg>
                Tasks
            </div>

            <div className={`flex-1 overflow-y-auto py-2.5 pl-6 [&::-webkit-scrollbar]:w-[6px] [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-white/30 [&::-webkit-scrollbar-thumb]:rounded-sm transition-opacity duration-200 ${expanded ? 'opacity-100 visible delay-100' : 'opacity-0 invisible'}`}>
                {loading && (
                    <div className="flex items-center justify-center h-full text-white/50">
                        Loading tasks <div className="ml-2.5 w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    </div>
                )}

                {!loading && !isAuthenticated && (
                    <div className="flex flex-col items-center justify-center h-full p-5 text-center">
                        <div className="text-sm text-white/70 mb-5">Connect to Google Tasks to see your tasks here</div>
                        <button className="bg-[#4285f4] text-white border-none py-3 px-6 rounded text-sm font-medium cursor-pointer transition-colors hover:bg-[#3367d6]" onClick={handleSignIn}>Connect Google Tasks</button>
                    </div>
                )}

                {!loading && isAuthenticated && error && (
                    <div className="p-5 text-center text-[#ff6b6b]">
                        <div>{error}</div>
                        <button className="bg-transparent text-white border border-white/30 py-2 px-4 rounded text-[13px] cursor-pointer mt-2.5 transition-colors hover:bg-white/10" onClick={() => loadTasks(true)}>Retry</button>
                    </div>
                )}

                {!loading && isAuthenticated && !error && data && data.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-full p-5 text-center text-white/50">
                        <div className="text-5xl mb-4 opacity-50">&#10003;</div>
                        <div>No tasks</div>
                    </div>
                )}

                {!loading && isAuthenticated && !error && data && data.map(list => {
                    if (!list.tasks || list.tasks.length === 0) return null;

                    const isCollapsed = collapsedLists[list.id];

                    return (
                        <div key={list.id} className="mb-2.5">
                            <div className="px-5 py-3 text-sm font-semibold text-white/70 uppercase tracking-wide cursor-pointer flex items-center gap-2 hover:bg-white/5" onClick={() => toggleList(list.id)}>
                                <span className={`text-[10px] transition-transform duration-200 ${isCollapsed ? '-rotate-90' : 'rotate-0'}`}>&#9660;</span>
                                {list.title}
                            </div>
                            <div className={`${isCollapsed ? 'hidden' : 'block'}`}>
                                {list.tasks.map(task => {
                                    let dateStr = '';
                                    let isOverdue = false;
                                    if (task.due) {
                                        const dueDate = new Date(task.due);
                                        const today = new Date();
                                        today.setHours(0, 0, 0, 0);
                                        if (dueDate < today) isOverdue = true;
                                        dateStr = dueDate.toLocaleDateString();
                                    }

                                    return (
                                        <div key={task.id} className="py-2.5 pr-5 pl-[35px] text-sm leading-snug border-b border-white/5 relative hover:bg-white/5 before:absolute before:left-5 before:top-[14px] before:w-2 before:h-2 before:border-2 before:border-white/50 before:rounded-[2px]">
                                            <div className="text-white">{task.title}</div>
                                            {dateStr && (
                                                <div className={`text-xs mt-1 ${isOverdue ? 'text-[#ff6b6b]' : 'text-white/50'}`}>
                                                    Due: {dateStr}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
