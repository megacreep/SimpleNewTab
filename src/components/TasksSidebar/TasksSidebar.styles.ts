import styled, { css, keyframes } from 'styled-components';

interface ExpandedProps {
    $isExpanded: boolean;
}

interface CollapsedProps {
    $isCollapsed?: boolean;
}

const spin = keyframes`
  to {
    transform: rotate(360deg);
  }
`;

export const SidebarContainer = styled.div<ExpandedProps>`
  position: relative;
  width: ${props => props.$isExpanded ? '320px' : '24px'};
  height: 100%;
  background: rgba(45, 45, 45, 0.95);
  color: #fff;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  flex-shrink: 0;
  transition: width 0.3s ease;
  visibility: visible;
`;

export const ToggleButton = styled.button`
  position: absolute;
  left: 0;
  top: 0;
  width: 24px;
  min-width: 24px;
  height: 100%;
  background: rgba(45, 45, 45, 0.95);
  border: none;
  border-radius: 0;
  color: rgba(255, 255, 255, 0.6);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  transition: background 0.2s ease, color 0.2s ease;
  box-shadow: -2px 0 8px rgba(0, 0, 0, 0.15);
  z-index: 10;

  &:hover {
    background: rgba(0, 0, 0, 0.8);
    color: rgba(255, 255, 255, 0.9);
  }

  /* Content provided by specialized components or props */
`;

// Helper for the toggle button content since we can't easily access parent state in child selector without context or passing prop again.
// Actually, let's just make a specific component for the arrow so we can control it via props closer to the element.
export const ToggleButtonArrow = styled(ToggleButton) <ExpandedProps>`
  &::before {
    content: '${props => props.$isExpanded ? '\\276F' : '\\276E'}';
  }
`;

export const Header = styled.div<ExpandedProps>`
  padding: 20px;
  padding-left: 34px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  font-size: 18px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 10px;
  white-space: nowrap;
  
  opacity: ${props => props.$isExpanded ? 1 : 0};
  visibility: ${props => props.$isExpanded ? 'visible' : 'hidden'};
  transition: ${props => props.$isExpanded ? 'opacity 0.3s 0.1s' : 'opacity 0.2s'};
`;

export const HeaderIcon = styled.svg`
  width: 24px;
  height: 24px;
  opacity: 0.9;
`;

export const TasksContent = styled.div<ExpandedProps>`
  flex: 1;
  overflow-y: auto;
  padding: 10px 0;
  padding-left: 24px;
  
  opacity: ${props => props.$isExpanded ? 1 : 0};
  visibility: ${props => props.$isExpanded ? 'visible' : 'hidden'};
  transition: ${props => props.$isExpanded ? 'opacity 0.3s 0.1s' : 'opacity 0.2s'};

  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.3);
    border-radius: 3px;
  }
`;

export const TaskListContainer = styled.div`
  margin-bottom: 10px;
`;

export const TaskListHeader = styled.div<CollapsedProps>`
  padding: 12px 20px;
  font-size: 14px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.7);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;

  &:hover {
    background: rgba(255, 255, 255, 0.05);
  }

  &::before {
    content: '\\25BC';
    font-size: 10px;
    transition: transform 0.2s ease;
    transform: ${props => props.$isCollapsed ? 'rotate(-90deg)' : 'none'};
  }
`;

export const TaskListItems = styled.div<CollapsedProps>`
  display: ${props => props.$isCollapsed ? 'none' : 'block'};
`;

export const TaskItem = styled.div`
  padding: 10px 20px 10px 35px;
  font-size: 14px;
  line-height: 1.4;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  position: relative;

  &::before {
    content: '';
    position: absolute;
    left: 20px;
    top: 14px;
    width: 8px;
    height: 8px;
    border: 2px solid rgba(255, 255, 255, 0.5);
    border-radius: 2px;
  }

  &:hover {
    background: rgba(255, 255, 255, 0.05);
  }
`;

export const TaskItemTitle = styled.div`
  color: #fff;
`;

interface TaskItemDueProps {
    $isOverdue?: boolean;
}

export const TaskItemDue = styled.div<TaskItemDueProps>`
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
  margin-top: 4px;
  
  ${props => props.$isOverdue && css`
    color: #ff6b6b;
  `}
`;

export const SignInContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 20px;
  text-align: center;
`;

export const SignInText = styled.div`
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 20px;
`;

export const SignInButton = styled.button`
  background: #4285f4;
  color: #fff;
  border: none;
  padding: 12px 24px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.2s ease;

  &:hover {
    background: #3367d6;
  }
`;

export const LoadingData = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: rgba(255, 255, 255, 0.5);

  &::after {
    content: '';
    width: 24px;
    height: 24px;
    border: 2px solid rgba(255, 255, 255, 0.3);
    border-top-color: #fff;
    border-radius: 50%;
    animation: ${spin} 1s linear infinite;
    margin-left: 10px;
  }
`;

export const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 20px;
  text-align: center;
  color: rgba(255, 255, 255, 0.5);
`;

export const EmptyIcon = styled.div`
  font-size: 48px;
  margin-bottom: 15px;
  opacity: 0.5;
`;

export const ErrorContainer = styled.div`
  padding: 20px;
  text-align: center;
  color: #ff6b6b;
`;

export const RetryButton = styled.button`
  background: transparent;
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.3);
  padding: 8px 16px;
  border-radius: 4px;
  font-size: 13px;
  cursor: pointer;
  margin-top: 10px;
  transition: background 0.2s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.1);
  }
`;
