import React, { useEffect, useState } from 'react';
import { googleTasks } from '../../services/googleTasks';
import type { GoogleTaskList } from '../../services/googleTasks';
import { storage } from '../../services/storage';
import './TasksSidebar.css';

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
        <div className={`tasks-sidebar ${expanded ? 'expanded' : ''}`}>
            <button className="tasks-toggle" onClick={handleToggle} title="Toggle Tasks" />

            <div className="tasks-header">
                <svg className="tasks-header-icon" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                </svg>
                Tasks
            </div>

            <div className="tasks-content">
                {loading && <div className="tasks-loading">Loading tasks</div>}

                {!loading && !isAuthenticated && (
                    <div className="tasks-signin">
                        <div className="tasks-signin-text">Connect to Google Tasks to see your tasks here</div>
                        <button className="tasks-signin-btn" onClick={handleSignIn}>Connect Google Tasks</button>
                    </div>
                )}

                {!loading && isAuthenticated && error && (
                    <div className="tasks-error">
                        <div>{error}</div>
                        <button className="tasks-retry-btn" onClick={() => loadTasks(true)}>Retry</button>
                    </div>
                )}

                {!loading && isAuthenticated && !error && data && data.length === 0 && (
                    <div className="tasks-empty">
                        <div className="tasks-empty-icon">&#10003;</div>
                        <div>No tasks</div>
                    </div>
                )}

                {!loading && isAuthenticated && !error && data && data.map(list => {
                    if (!list.tasks || list.tasks.length === 0) return null;

                    return (
                        <div key={list.id} className={`task-list ${collapsedLists[list.id] ? 'collapsed' : ''}`}>
                            <div className="task-list-header" onClick={() => toggleList(list.id)}>
                                {list.title}
                            </div>
                            <div className="task-list-items">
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
                                        <div key={task.id} className="task-item">
                                            <div className="task-item-title">{task.title}</div>
                                            {dateStr && (
                                                <div className={`task-item-due ${isOverdue ? 'overdue' : ''}`}>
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
