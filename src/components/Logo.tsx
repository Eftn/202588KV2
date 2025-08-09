import React from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import logoImage from '../assets/images/claimiq-logo.jpg';

interface LogoProps {
  size?: 'small' | 'medium' | 'large';
  showText?: boolean;
  variant?: 'light' | 'dark';
  onClick?: () => void;
}

const LogoContainer = styled.div<{ $size: string }>`
  display: flex;
  align-items: center;
  gap: ${({ $size }) => 
    $size === 'small' ? '8px' : 
    $size === 'medium' ? '12px' : 
    '16px'
  };
  cursor: pointer;
  transition: transform 0.2s ease;

  &:hover {
    transform: scale(1.02);
  }
`;

const LogoImage = styled.img<{ $size: string }>`
  height: ${({ $size }) => 
    $size === 'small' ? '32px' : 
    $size === 'medium' ? '40px' : 
    '48px'
  };
  width: auto;
  object-fit: contain;
`;

const LogoText = styled.div<{ $size: string; $variant: string }>`
  font-family: ${({ theme }) => theme.typography.fontFamily};
  font-weight: ${({ theme }) => theme.typography.fontWeights.bold};
  font-size: ${({ $size }) => 
    $size === 'small' ? '18px' : 
    $size === 'medium' ? '24px' : 
    '28px'
  };
  color: ${({ theme, $variant }) => 
    $variant === 'light' ? theme.colors.white : theme.colors.primaryBlue
  };
  letter-spacing: -0.5px;
  
  span {
    color: ${({ theme }) => theme.colors.accentCyan};
  }
`;

export const Logo: React.FC<LogoProps> = ({
  size = 'medium',
  showText = true,
  variant = 'dark',
  onClick
}) => {
  const navigate = useNavigate();
  
  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      // Default behavior: navigate to landing dashboard
      navigate('/dashboard');
    }
  };
  
  return (
    <LogoContainer $size={size} onClick={handleClick}>
      <LogoImage
        src={logoImage}
        alt="ClaimIQ Logo"
        $size={size}
      />
      {showText && (
        <LogoText $size={size} $variant={variant}>
          Claim<span>IQ</span>
        </LogoText>
      )}
    </LogoContainer>
  );
};

export default Logo;