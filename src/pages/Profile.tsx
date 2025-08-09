import React, { useState } from 'react';
import styled from 'styled-components';
import { FiUser, FiMail, FiPhone, FiBriefcase, FiMapPin, FiCalendar, FiEdit2, FiCamera, FiSave, FiX } from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';
import { useToastContext } from '../contexts/ToastContext';

const ProfileContainer = styled.div`
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
`;

const ProfileHeader = styled.div`
  background: ${({ theme }) => theme.colors.white};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  padding: 2rem;
  box-shadow: ${({ theme }) => theme.shadows.sm};
  margin-bottom: 2rem;
  display: flex;
  align-items: center;
  gap: 2rem;
  
  @media (max-width: 768px) {
    flex-direction: column;
    text-align: center;
  }
`;

const AvatarSection = styled.div`
  position: relative;
`;

const Avatar = styled.div`
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: linear-gradient(135deg, ${({ theme }) => theme.colors.primary}, ${({ theme }) => theme.colors.accentBlue});
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 3rem;
  font-weight: 600;
  position: relative;
  overflow: hidden;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const AvatarUpload = styled.button`
  position: absolute;
  bottom: 0;
  right: 0;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.primary};
  color: white;
  border: 3px solid white;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${({ theme }) => theme.colors.primaryDark};
    transform: scale(1.1);
  }
  
  svg {
    font-size: 16px;
  }
`;

const ProfileInfo = styled.div`
  flex: 1;
  
  h1 {
    font-size: 2rem;
    font-weight: 600;
    color: ${({ theme }) => theme.colors.text};
    margin-bottom: 0.5rem;
  }
  
  p {
    color: ${({ theme }) => theme.colors.textSecondary};
    font-size: 1rem;
    margin-bottom: 0.25rem;
  }
`;

const ProfileStats = styled.div`
  display: flex;
  gap: 2rem;
  margin-top: 1rem;
  
  @media (max-width: 768px) {
    justify-content: center;
  }
`;

const Stat = styled.div`
  text-align: center;
  
  .value {
    font-size: 1.5rem;
    font-weight: 600;
    color: ${({ theme }) => theme.colors.primary};
  }
  
  .label {
    font-size: 0.875rem;
    color: ${({ theme }) => theme.colors.textSecondary};
  }
`;

const ProfileContent = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const Section = styled.div`
  background: ${({ theme }) => theme.colors.white};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  padding: 2rem;
  box-shadow: ${({ theme }) => theme.shadows.sm};
`;

const SectionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  
  h2 {
    font-size: 1.25rem;
    font-weight: 600;
    color: ${({ theme }) => theme.colors.text};
  }
`;

const EditButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: transparent;
  color: ${({ theme }) => theme.colors.primary};
  border: 1px solid ${({ theme }) => theme.colors.primary};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${({ theme }) => theme.colors.primary};
    color: white;
  }
  
  svg {
    font-size: 16px;
  }
`;

const InfoItem = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  
  &:last-child {
    border-bottom: none;
  }
  
  svg {
    font-size: 1.125rem;
    color: ${({ theme }) => theme.colors.textSecondary};
  }
`;

const InfoLabel = styled.span`
  font-size: 0.875rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  min-width: 120px;
`;

const InfoValue = styled.span`
  font-size: 0.875rem;
  color: ${({ theme }) => theme.colors.text};
  font-weight: 500;
`;

const Input = styled.input`
  flex: 1;
  padding: 0.5rem;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  font-size: 0.875rem;
  
  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: 1.5rem;
  justify-content: flex-end;
`;

const Button = styled.button<{ $variant?: 'primary' | 'secondary' }>`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: ${({ theme, $variant }) => 
    $variant === 'primary' ? theme.colors.primary : 'transparent'};
  color: ${({ theme, $variant }) => 
    $variant === 'primary' ? 'white' : theme.colors.text};
  border: 1px solid ${({ theme, $variant }) => 
    $variant === 'primary' ? theme.colors.primary : theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${({ theme, $variant }) => 
      $variant === 'primary' ? theme.colors.primaryDark : theme.colors.backgroundDark};
  }
`;

const ActivityItem = styled.div`
  display: flex;
  align-items: start;
  gap: 1rem;
  padding: 1rem 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  
  &:last-child {
    border-bottom: none;
  }
`;

const ActivityIcon = styled.div`
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.primary}10;
  color: ${({ theme }) => theme.colors.primary};
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

const ActivityContent = styled.div`
  flex: 1;
  
  .title {
    font-size: 0.875rem;
    color: ${({ theme }) => theme.colors.text};
    font-weight: 500;
    margin-bottom: 0.25rem;
  }
  
  .time {
    font-size: 0.75rem;
    color: ${({ theme }) => theme.colors.textSecondary};
  }
`;

const Profile: React.FC = () => {
  const { user } = useAuth();
  const toast = useToastContext();
  const [isEditingPersonal, setIsEditingPersonal] = useState(false);
  const [isEditingContact, setIsEditingContact] = useState(false);
  
  const [personalInfo, setPersonalInfo] = useState({
    name: user?.name || 'John Doe',
    role: user?.role || 'Administrator',
    department: user?.department || 'IT Administration',
    joinDate: 'January 15, 2023'
  });
  
  const [contactInfo, setContactInfo] = useState({
    email: user?.email || 'admin@claimiq.com',
    phone: '+1 (555) 123-4567',
    location: 'Chicago, IL'
  });

  const handleSavePersonal = () => {
    setIsEditingPersonal(false);
    toast.success('Profile Updated', 'Personal information has been saved');
  };

  const handleSaveContact = () => {
    setIsEditingContact(false);
    toast.success('Profile Updated', 'Contact information has been saved');
  };

  const handleAvatarUpload = () => {
    toast.info('Avatar Upload', 'This feature is coming soon');
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <ProfileContainer>
      <ProfileHeader>
        <AvatarSection>
          <Avatar>
            {getInitials(personalInfo.name)}
          </Avatar>
          <AvatarUpload onClick={handleAvatarUpload}>
            <FiCamera />
          </AvatarUpload>
        </AvatarSection>
        
        <ProfileInfo>
          <h1>{personalInfo.name}</h1>
          <p>{personalInfo.role} • {personalInfo.department}</p>
          <p>Member since {personalInfo.joinDate}</p>
          
          <ProfileStats>
            <Stat>
              <div className="value">847</div>
              <div className="label">Claims Processed</div>
            </Stat>
            <Stat>
              <div className="value">98.5%</div>
              <div className="label">Accuracy Rate</div>
            </Stat>
            <Stat>
              <div className="value">4.9</div>
              <div className="label">Performance Score</div>
            </Stat>
          </ProfileStats>
        </ProfileInfo>
      </ProfileHeader>
      
      <ProfileContent>
        <Section>
          <SectionHeader>
            <h2>Personal Information</h2>
            {!isEditingPersonal && (
              <EditButton onClick={() => setIsEditingPersonal(true)}>
                <FiEdit2 />
                Edit
              </EditButton>
            )}
          </SectionHeader>
          
          <InfoItem>
            <FiUser />
            <InfoLabel>Full Name</InfoLabel>
            {isEditingPersonal ? (
              <Input 
                value={personalInfo.name}
                onChange={(e) => setPersonalInfo({...personalInfo, name: e.target.value})}
              />
            ) : (
              <InfoValue>{personalInfo.name}</InfoValue>
            )}
          </InfoItem>
          
          <InfoItem>
            <FiBriefcase />
            <InfoLabel>Role</InfoLabel>
            <InfoValue>{personalInfo.role}</InfoValue>
          </InfoItem>
          
          <InfoItem>
            <FiBriefcase />
            <InfoLabel>Department</InfoLabel>
            {isEditingPersonal ? (
              <Input 
                value={personalInfo.department}
                onChange={(e) => setPersonalInfo({...personalInfo, department: e.target.value})}
              />
            ) : (
              <InfoValue>{personalInfo.department}</InfoValue>
            )}
          </InfoItem>
          
          <InfoItem>
            <FiCalendar />
            <InfoLabel>Join Date</InfoLabel>
            <InfoValue>{personalInfo.joinDate}</InfoValue>
          </InfoItem>
          
          {isEditingPersonal && (
            <ButtonGroup>
              <Button $variant="secondary" onClick={() => setIsEditingPersonal(false)}>
                <FiX />
                Cancel
              </Button>
              <Button $variant="primary" onClick={handleSavePersonal}>
                <FiSave />
                Save
              </Button>
            </ButtonGroup>
          )}
        </Section>
        
        <Section>
          <SectionHeader>
            <h2>Contact Information</h2>
            {!isEditingContact && (
              <EditButton onClick={() => setIsEditingContact(true)}>
                <FiEdit2 />
                Edit
              </EditButton>
            )}
          </SectionHeader>
          
          <InfoItem>
            <FiMail />
            <InfoLabel>Email</InfoLabel>
            {isEditingContact ? (
              <Input 
                type="email"
                value={contactInfo.email}
                onChange={(e) => setContactInfo({...contactInfo, email: e.target.value})}
              />
            ) : (
              <InfoValue>{contactInfo.email}</InfoValue>
            )}
          </InfoItem>
          
          <InfoItem>
            <FiPhone />
            <InfoLabel>Phone</InfoLabel>
            {isEditingContact ? (
              <Input 
                type="tel"
                value={contactInfo.phone}
                onChange={(e) => setContactInfo({...contactInfo, phone: e.target.value})}
              />
            ) : (
              <InfoValue>{contactInfo.phone}</InfoValue>
            )}
          </InfoItem>
          
          <InfoItem>
            <FiMapPin />
            <InfoLabel>Location</InfoLabel>
            {isEditingContact ? (
              <Input 
                value={contactInfo.location}
                onChange={(e) => setContactInfo({...contactInfo, location: e.target.value})}
              />
            ) : (
              <InfoValue>{contactInfo.location}</InfoValue>
            )}
          </InfoItem>
          
          {isEditingContact && (
            <ButtonGroup>
              <Button $variant="secondary" onClick={() => setIsEditingContact(false)}>
                <FiX />
                Cancel
              </Button>
              <Button $variant="primary" onClick={handleSaveContact}>
                <FiSave />
                Save
              </Button>
            </ButtonGroup>
          )}
        </Section>
        
        <Section style={{ gridColumn: '1 / -1' }}>
          <SectionHeader>
            <h2>Recent Activity</h2>
          </SectionHeader>
          
          <ActivityItem>
            <ActivityIcon>
              <FiBriefcase />
            </ActivityIcon>
            <ActivityContent>
              <div className="title">Processed 23 claims in batch #4521</div>
              <div className="time">2 hours ago</div>
            </ActivityContent>
          </ActivityItem>
          
          <ActivityItem>
            <ActivityIcon>
              <FiUser />
            </ActivityIcon>
            <ActivityContent>
              <div className="title">Updated profile information</div>
              <div className="time">Yesterday at 3:45 PM</div>
            </ActivityContent>
          </ActivityItem>
          
          <ActivityItem>
            <ActivityIcon>
              <FiBriefcase />
            </ActivityIcon>
            <ActivityContent>
              <div className="title">Completed appeals review for case #8934</div>
              <div className="time">2 days ago</div>
            </ActivityContent>
          </ActivityItem>
        </Section>
      </ProfileContent>
    </ProfileContainer>
  );
};

export default Profile;