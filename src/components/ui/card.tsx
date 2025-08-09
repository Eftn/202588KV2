import React from 'react';
import styled from 'styled-components';

const StyledCard = styled.div`
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  overflow: hidden;
`;

const StyledCardHeader = styled.div`
  padding: 20px;
  border-bottom: 1px solid #e5e7eb;
`;

const StyledCardTitle = styled.h3`
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
`;

const StyledCardContent = styled.div`
  padding: 20px;
`;

export const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => {
    return <StyledCard className={className}>{children}</StyledCard>;
};

export const CardHeader: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => {
    return <StyledCardHeader className={className}>{children}</StyledCardHeader>;
};

export const CardTitle: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => {
    return <StyledCardTitle className={className}>{children}</StyledCardTitle>;
};

export const CardContent: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => {
    return <StyledCardContent className={className}>{children}</StyledCardContent>;
};