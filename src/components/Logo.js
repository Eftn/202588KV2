import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import logoImage from '../assets/images/claimiq-logo.jpg';
const LogoContainer = styled.div `
  display: flex;
  align-items: center;
  gap: ${({ $size }) => $size === 'small' ? '8px' :
    $size === 'medium' ? '12px' :
        '16px'};
  cursor: pointer;
  transition: transform 0.2s ease;

  &:hover {
    transform: scale(1.02);
  }
`;
const LogoImage = styled.img `
  height: ${({ $size }) => $size === 'small' ? '32px' :
    $size === 'medium' ? '40px' :
        '48px'};
  width: auto;
  object-fit: contain;
`;
const LogoText = styled.div `
  font-family: ${({ theme }) => theme.typography.fontFamily};
  font-weight: ${({ theme }) => theme.typography.fontWeights.bold};
  font-size: ${({ $size }) => $size === 'small' ? '18px' :
    $size === 'medium' ? '24px' :
        '28px'};
  color: ${({ theme, $variant }) => $variant === 'light' ? theme.colors.white : theme.colors.primaryBlue};
  letter-spacing: -0.5px;
  
  span {
    color: ${({ theme }) => theme.colors.accentCyan};
  }
`;
export const Logo = ({ size = 'medium', showText = true, variant = 'dark', onClick }) => {
    const navigate = useNavigate();
    const handleClick = () => {
        if (onClick) {
            onClick();
        }
        else {
            // Default behavior: navigate to landing dashboard
            navigate('/dashboard');
        }
    };
    return (_jsxs(LogoContainer, { "$size": size, onClick: handleClick, children: [_jsx(LogoImage, { src: logoImage, alt: "ClaimIQ Logo", "$size": size }), showText && (_jsxs(LogoText, { "$size": size, "$variant": variant, children: ["Claim", _jsx("span", { children: "IQ" })] }))] }));
};
export default Logo;
