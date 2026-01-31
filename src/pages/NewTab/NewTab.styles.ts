import styled, { createGlobalStyle } from 'styled-components';
import Masonry from 'react-masonry-css';

export const GlobalStyle = createGlobalStyle`
  html,
  body {
    margin: 0;
    padding: 0;
    height: 100%;
    width: 100%;
    overflow: hidden;
    background-color: #1a1a1a;
  }
`;

export const MainContainer = styled.div`
  display: flex;
  height: 100vh;
  width: 100%;
  position: relative;
`;

export const MasonryContainer = styled.div`
  flex: 1;
  padding: 4px;
  height: 100%;
  /* Changed from 135% to 100% since we handle scrolling inside masonry if needed, or container */
  /* If we want the masonry to scroll, main-container should handle overflow or masonry-container */
  overflow-y: hidden;
  box-sizing: border-box;
`;

export const StyledMasonry = styled(Masonry)`
  display: flex;
  margin-left: -4px; /* gutter size offset */
  width: auto;

  .my-masonry-grid_column {
    padding-left: 4px; /* gutter size */
    background-clip: padding-box;
  }
`;

export const MasonryItem = styled.img`
  margin-bottom: 4px;
  display: block;
  width: 100%;
  border-radius: 4px;
  opacity: 1;
  /* React handles loading state so we can default to 1 or animate in */
  transition: opacity 0.3s ease;
`;

export const EmptyState = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: rgba(255, 255, 255, 0.5);
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  font-size: 18px;
`;
