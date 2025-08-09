import React, { useState } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FaGoogle, FaMicrosoft, FaKey, FaEnvelope, FaLock, FaArrowRight } from 'react-icons/fa';
import { SiOkta } from 'react-icons/si';
import { PageTransition } from '../components/PageTransition';
import { fadeVariants, scaleVariants, buttonVariants } from '../utils/animations';
import { authAPI } from '../services/api';
import Logo from '../components/Logo';

const SignInContainer = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, ${props => props.theme.colors.background} 0%, ${props => props.theme.colors.backgroundDark} 100%);
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: -50%;
    right: -50%;
    width: 200%;
    height: 200%;
    background: radial-gradient(circle, ${props => props.theme.colors.primary}10 0%, transparent 70%);
    animation: rotate 30s linear infinite;
  }

  @keyframes rotate {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
`;

const SignInCard = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  border-radius: 16px;
  padding: 48px;
  width: 100%;
  max-width: 480px;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  position: relative;
  z-index: 1;
`;

const LogoWrapper = styled(motion.div)`
  display: flex;
  justify-content: center;
  margin-bottom: 32px;
`;

const Tagline = styled.p`
  color: ${props => props.theme.colors.textSecondary};
  font-size: 14px;
  margin-top: 8px;
  text-align: center;
`;

const Title = styled.h2`
  font-size: 24px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  text-align: center;
  margin-bottom: 32px;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const InputGroup = styled.div`
  position: relative;
`;

const InputIcon = styled.div`
  position: absolute;
  left: 16px;
  top: 50%;
  transform: translateY(-50%);
  color: ${props => props.theme.colors.textSecondary};
  font-size: 18px;
`;

const Input = styled.input`
  width: 100%;
  padding: 14px 16px 14px 48px;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 8px;
  font-size: 16px;
  background: ${props => props.theme.colors.background};
  color: ${props => props.theme.colors.text};
  transition: all 0.2s ease;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
    box-shadow: 0 0 0 3px ${props => props.theme.colors.primary}20;
  }

  &::placeholder {
    color: ${props => props.theme.colors.textSecondary};
  }
`;

const RememberForgot = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: -8px;
`;

const CheckboxLabel = styled.label`
  display: flex;
  align-items: center;
  gap: 8px;
  color: ${props => props.theme.colors.textSecondary};
  font-size: 14px;
  cursor: pointer;

  input {
    width: 16px;
    height: 16px;
    cursor: pointer;
  }
`;

const ForgotLink = styled.a`
  color: ${props => props.theme.colors.primary};
  font-size: 14px;
  text-decoration: none;
  transition: opacity 0.2s ease;

  &:hover {
    opacity: 0.8;
  }
`;

const SignInButton = styled(motion.button)`
  width: 100%;
  padding: 14px 24px;
  background: ${props => props.theme.colors.primary};
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.primaryDark};
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const Divider = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  margin: 32px 0;

  &::before,
  &::after {
    content: '';
    flex: 1;
    height: 1px;
    background: ${props => props.theme.colors.border};
  }

  span {
    color: ${props => props.theme.colors.textSecondary};
    font-size: 14px;
  }
`;

const SSOSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const SSOButton = styled(motion.button)`
  width: 100%;
  padding: 12px 24px;
  background: ${props => props.theme.colors.surface};
  color: ${props => props.theme.colors.text};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.background};
    border-color: ${props => props.theme.colors.primary};
  }

  svg {
    font-size: 20px;
  }
`;

const GoogleIcon = styled(FaGoogle)`
  color: #4285F4;
`;

const MicrosoftIcon = styled(FaMicrosoft)`
  color: #00A4EF;
`;

const OktaIcon = styled(SiOkta)`
  color: #007DC1;
`;

const SAMLButton = styled(SSOButton)`
  background: ${props => props.theme.colors.backgroundDark};
  border-color: ${props => props.theme.colors.primary};
  color: ${props => props.theme.colors.primary};

  &:hover {
    background: ${props => props.theme.colors.primary};
    color: white;
  }
`;

const Footer = styled.div`
  text-align: center;
  margin-top: 32px;
  color: ${props => props.theme.colors.textSecondary};
  font-size: 14px;
`;

const DemoCredentials = styled.div`
  background: ${props => props.theme.colors.primary}10;
  border: 1px solid ${props => props.theme.colors.primary}30;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 24px;
`;

const DemoTitle = styled.h4`
  font-size: 14px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin: 0 0 8px 0;
`;

const DemoInfo = styled.div`
  font-size: 13px;
  color: ${props => props.theme.colors.textSecondary};
  line-height: 1.5;
`;

const DemoCredential = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 4px;
`;

const CopyButton = styled.button`
  background: none;
  border: none;
  color: ${props => props.theme.colors.primary};
  font-size: 12px;
  cursor: pointer;
  padding: 2px 8px;
  border-radius: 4px;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.primary}10;
  }
`;

const DemoButton = styled.button`
  width: 100%;
  margin-top: 12px;
  padding: 8px 16px;
  background: transparent;
  color: ${props => props.theme.colors.primary};
  border: 1px solid ${props => props.theme.colors.primary};
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.primary};
    color: white;
  }
`;

const SecurityBadge = styled(motion.div)`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 24px;
  color: ${props => props.theme.colors.success};
  font-size: 12px;

  svg {
    font-size: 16px;
  }
`;

const LoadingSpinner = styled(motion.div)`
  width: 20px;
  height: 20px;
  border: 2px solid white;
  border-top-color: transparent;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;

  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;

export const SignIn: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('[SignIn] Form submitted with:', { email, password });
    setIsLoading(true);

    try {
      // Use API service for authentication
      console.log('[SignIn] Calling authAPI.login...');
      const response = await authAPI.login(email, password);
      console.log('[SignIn] Login response:', response);

      if (response.success) {
        // Store authentication data
        localStorage.setItem('isAuthenticated', 'true');
        localStorage.setItem('authToken', response.token);
        localStorage.setItem('userEmail', response.user.email);
        localStorage.setItem('userRole', response.user.role);
        localStorage.setItem('userName', response.user.name);
        localStorage.setItem('userId', response.user.id);
        console.log('[SignIn] Authentication data stored, navigating to dashboard...');

        // Navigate to dashboard
        setTimeout(() => {
          setIsLoading(false);
          navigate('/dashboard');
        }, 500);
      } else {
        setIsLoading(false);
        // In a real app, show error message
        console.error('[SignIn] Login failed - response not successful');
      }
    } catch (error) {
      console.error('[SignIn] Authentication error:', error);
      setIsLoading(false);
      // In a real app, show error toast/notification
    }
  };

  const handleCopyCredential = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const handleUseDemoCredentials = () => {
    setEmail('demo@claimiq.com');
    setPassword('demo123');
  };

  const handleSSOLogin = (provider: string) => {
    console.log(`Logging in with ${provider}`);
    // Simulate SSO authentication
    setTimeout(() => {
      // Set authentication state
      localStorage.setItem('isAuthenticated', 'true');
      localStorage.setItem('authProvider', provider);
      navigate('/dashboard');
    }, 1000);
  };

  return (
    <PageTransition>
      <SignInContainer>
        <SignInCard
          initial="hidden"
          animate="visible"
          variants={scaleVariants}
        >
          <LogoWrapper
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Logo size="large" showText={false} />
          </LogoWrapper>
          <Tagline>Enterprise Claims Intelligence Platform</Tagline>

          <Title>Sign in to your account</Title>

          <DemoCredentials>
            <DemoTitle>Demo Credentials</DemoTitle>
            <DemoInfo>
              Use these credentials to explore the ClaimIQ platform:
            </DemoInfo>
            <DemoCredential>
              <span><strong>Email:</strong> demo@claimiq.com</span>
              <CopyButton onClick={() => handleCopyCredential('demo@claimiq.com')}>Copy</CopyButton>
            </DemoCredential>
            <DemoCredential>
              <span><strong>Password:</strong> demo123</span>
              <CopyButton onClick={() => handleCopyCredential('demo123')}>Copy</CopyButton>
            </DemoCredential>
            <DemoButton type="button" onClick={handleUseDemoCredentials}>
              Use Demo Credentials
            </DemoButton>
          </DemoCredentials>

          <Form onSubmit={handleSubmit}>
            <InputGroup>
              <InputIcon>
                <FaEnvelope />
              </InputIcon>
              <Input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </InputGroup>

            <InputGroup>
              <InputIcon>
                <FaLock />
              </InputIcon>
              <Input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </InputGroup>

            <RememberForgot>
              <CheckboxLabel>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                Remember me
              </CheckboxLabel>
              <ForgotLink href="#">Forgot password?</ForgotLink>
            </RememberForgot>

            <SignInButton
              type="submit"
              disabled={isLoading}
              variants={buttonVariants}
              whileHover="hover"
              whileTap="tap"
            >
              {isLoading ? (
                <LoadingSpinner />
              ) : (
                <>
                  Sign in
                  <FaArrowRight />
                </>
              )}
            </SignInButton>
          </Form>

          <Divider>
            <span>Or continue with</span>
          </Divider>

          <SSOSection>
            <SSOButton
              onClick={() => handleSSOLogin('Google')}
              variants={buttonVariants}
              whileHover="hover"
              whileTap="tap"
            >
              <GoogleIcon />
              Sign in with Google
            </SSOButton>

            <SSOButton
              onClick={() => handleSSOLogin('Microsoft')}
              variants={buttonVariants}
              whileHover="hover"
              whileTap="tap"
            >
              <MicrosoftIcon />
              Sign in with Microsoft
            </SSOButton>

            <SSOButton
              onClick={() => handleSSOLogin('Okta')}
              variants={buttonVariants}
              whileHover="hover"
              whileTap="tap"
            >
              <OktaIcon />
              Sign in with Okta
            </SSOButton>

            <SAMLButton
              onClick={() => handleSSOLogin('SAML')}
              variants={buttonVariants}
              whileHover="hover"
              whileTap="tap"
            >
              <FaKey />
              Enterprise SSO (SAML)
            </SAMLButton>
          </SSOSection>

          <SecurityBadge
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <FaLock />
            Secured with 256-bit encryption
          </SecurityBadge>

          <Footer>
            <p>© 2024 ClaimIQ. All rights reserved.</p>
            <p style={{ marginTop: '8px' }}>
              <a href="#" style={{ color: 'inherit' }}>Privacy Policy</a>
              {' • '}
              <a href="#" style={{ color: 'inherit' }}>Terms of Service</a>
            </p>
          </Footer>
        </SignInCard>
      </SignInContainer>
    </PageTransition>
  );
};

export default SignIn;