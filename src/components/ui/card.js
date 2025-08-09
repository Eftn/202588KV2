import { jsx as _jsx } from "react/jsx-runtime";
import styled from 'styled-components';
const StyledCard = styled.div `
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  overflow: hidden;
`;
const StyledCardHeader = styled.div `
  padding: 20px;
  border-bottom: 1px solid #e5e7eb;
`;
const StyledCardTitle = styled.h3 `
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
`;
const StyledCardContent = styled.div `
  padding: 20px;
`;
export const Card = ({ children, className }) => {
    return _jsx(StyledCard, { className: className, children: children });
};
export const CardHeader = ({ children, className }) => {
    return _jsx(StyledCardHeader, { className: className, children: children });
};
export const CardTitle = ({ children, className }) => {
    return _jsx(StyledCardTitle, { className: className, children: children });
};
export const CardContent = ({ children, className }) => {
    return _jsx(StyledCardContent, { className: className, children: children });
};
