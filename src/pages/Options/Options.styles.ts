import styled, { createGlobalStyle } from 'styled-components';

export const GlobalStyle = createGlobalStyle`
  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    margin: 0;
    padding: 0;
    background: #f5f5f5;
    color: #333;
  }
`;

export const OptionsContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  position: relative;
  min-height: 100vh;
`;

export const Header = styled.header`
  margin-bottom: 30px;
  border-bottom: 1px solid #ddd;
  padding-bottom: 10px;
`;

export const Title = styled.h1`
  font-size: 24px;
  font-weight: 500;
  margin: 0;
`;

export const UploadSection = styled.section`
  margin-bottom: 30px;
`;

interface DropZoneProps {
    $isActive: boolean;
}

export const DropZone = styled.div<DropZoneProps>`
  border: 2px dashed #ccc;
  border-radius: 8px;
  padding: 40px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s ease;
  background: #fff;
  
  ${props => props.$isActive && `
    border-color: #4285f4;
    background: #f8faff;
    color: #4285f4;
  `}

  &:hover {
    border-color: #4285f4;
    background: #f8faff;
    color: #4285f4;
  }
`;

export const DropZoneText = styled.p`
  font-size: 16px;
  margin: 0;
`;

export const ImagesSection = styled.section``;

export const ImageGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 15px;
`;

export const DeleteButton = styled.button`
  position: absolute;
  top: 5px;
  right: 5px;
  width: 24px;
  height: 24px;
  background: rgba(0, 0, 0, 0.6);
  color: #fff;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  line-height: 1;
  opacity: 0;
  transition: opacity 0.2s;

  &:hover {
    background: rgba(200, 0, 0, 0.8);
  }
`;

export const ImageCard = styled.div`
  position: relative;
  aspect-ratio: 16 / 9;
  border-radius: 4px;
  overflow: hidden;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  background: #e0e0e0;

  &:hover ${DeleteButton} {
    opacity: 1;
  }
`;

export const ImagePreview = styled.div`
  width: 100%;
  height: 100%;
  background-size: cover;
  background-position: center;
`;

export const DragOverlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(66, 133, 244, 0.9);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  z-index: 100;
  pointer-events: none;
`;
