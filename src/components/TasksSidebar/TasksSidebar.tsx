import React, { useEffect, useState } from 'react';
import { googleTasks } from '../../services/googleTasks';
import type { GoogleTaskList } from '../../services/googleTasks';
import { storage } from '../../services/storage';
import {
    SidebarContainer,
    ToggleButtonArrow,
    Header,
    HeaderIcon,
    TasksContent,
    LoadingData,
    SignInContainer,
    SignInText,
    SignInButton,
    ErrorContainer,
    RetryButton,
    EmptyState,
    EmptyIcon,
    TaskListContainer,
    TaskListHeader,
    TaskListItems,
    TaskItem,
    TaskItemTitle,
    TaskItemDue
} from './TasksSidebar.styles';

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
        <SidebarContainer $isExpanded={expanded}>
            <ToggleButtonArrow
                onClick={handleToggle}
                title="Toggle Tasks"
                $isExpanded={expanded}
            />

            <Header $isExpanded={expanded}>
                <HeaderIcon viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                </HeaderIcon>
                Tasks
            </Header>

            <TasksContent $isExpanded={expanded}>
                {loading && <LoadingData>Loading tasks</LoadingData>}

                {!loading && !isAuthenticated && (
                    <SignInContainer>
                        <SignInText>Connect to Google Tasks to see your tasks here</SignInText>
                        <SignInButton onClick={handleSignIn}>Connect Google Tasks</SignInButton>
                    </SignInContainer>
                )}

                {!loading && isAuthenticated && error && (
                    <ErrorContainer>
                        <div>{error}</div>
                        <RetryButton onClick={() => loadTasks(true)}>Retry</RetryButton>
                    </ErrorContainer>
                )}

                {!loading && isAuthenticated && !error && data && data.length === 0 && (
                    <EmptyState>
                        <EmptyIcon>&#10003;</EmptyIcon>
                        <div>No tasks</div>
                    </EmptyState>
                )}

                {!loading && isAuthenticated && !error && data && data.map(list => {
                    if (!list.tasks || list.tasks.length === 0) return null;

                    return (
                        <TaskListContainer key={list.id}>
                            <TaskListHeader
                                onClick={() => toggleList(list.id)}
                                $isCollapsed={collapsedLists[list.id]}
                            >
                                {list.title}
                            </TaskListHeader>
                            <TaskListItems $isCollapsed={collapsedLists[list.id]}>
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
                                        <TaskItem key={task.id}>
                                            <TaskItemTitle>{task.title}</TaskItemTitle>
                                            {dateStr && (
                                                <TaskItemDue $isOverdue={isOverdue}>
                                                    Due: {dateStr}
                                                </TaskItemDue>
                                            )}
                                        </TaskItem>
                                    );
                                })}
                            </TaskListItems>
                        </TaskListContainer>
                    );
                })}
            </TasksContent>
        </SidebarContainer>
    );
};
