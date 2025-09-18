import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import axios from 'axios';

const Settings = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('account');
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    smsNotifications: false,
    appointmentReminders: true,
    systemUpdates: false
  });
  const navigate = useNavigate();

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/auth/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUser(response.data);
    } catch (error) {
      setError('Failed to load user data');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleNotificationChange = (key) => {
    setNotifications(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError('New passwords do not match');
      return;
    }
    
    try {
      const token = localStorage.getItem('token');
      await axios.put('/api/auth/change-password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
      alert('Password updated successfully!');
    } catch (error) {
      setError('Failed to update password');
    }
  };

  const handleDeleteAccount = async () => {
    if (window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete('/api/auth/account', {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
      } catch (error) {
        setError('Failed to delete account');
      }
    }
  };

  if (loading) {
    return <LoadingContainer>Loading settings...</LoadingContainer>;
  }

  if (error) {
    return <ErrorContainer>{error}</ErrorContainer>;
  }

  return (
    <Container>
      <Header>
        <BackButton onClick={() => navigate('/dashboard')}>← Back to Dashboard</BackButton>
        <Title>Settings</Title>
      </Header>

      <SettingsCard>
        <TabNavigation>
          <Tab 
            active={activeTab === 'account'} 
            onClick={() => setActiveTab('account')}
          >
            Account
          </Tab>
          <Tab 
            active={activeTab === 'security'} 
            onClick={() => setActiveTab('security')}
          >
            Security
          </Tab>
          <Tab 
            active={activeTab === 'notifications'} 
            onClick={() => setActiveTab('notifications')}
          >
            Notifications
          </Tab>
          <Tab 
            active={activeTab === 'privacy'} 
            onClick={() => setActiveTab('privacy')}
          >
            Privacy
          </Tab>
        </TabNavigation>

        <TabContent>
          {activeTab === 'account' && (
            <TabPanel>
              <SectionTitle>Account Information</SectionTitle>
              <InfoGrid>
                <InfoItem>
                  <InfoLabel>Username</InfoLabel>
                  <InfoValue>{user?.username}</InfoValue>
                </InfoItem>
                <InfoItem>
                  <InfoLabel>Email</InfoLabel>
                  <InfoValue>{user?.email}</InfoValue>
                </InfoItem>
                <InfoItem>
                  <InfoLabel>Role</InfoLabel>
                  <InfoValue>{user?.role?.replace('_', ' ').toUpperCase()}</InfoValue>
                </InfoItem>
                <InfoItem>
                  <InfoLabel>Member Since</InfoLabel>
                  <InfoValue>{new Date(user?.createdAt).toLocaleDateString()}</InfoValue>
                </InfoItem>
              </InfoGrid>
              
              <ActionSection>
                <ActionButton onClick={() => navigate('/profile')}>Edit Profile</ActionButton>
              </ActionSection>
            </TabPanel>
          )}

          {activeTab === 'security' && (
            <TabPanel>
              <SectionTitle>Change Password</SectionTitle>
              <Form onSubmit={handlePasswordSubmit}>
                <FormGroup>
                  <Label>Current Password</Label>
                  <Input
                    type="password"
                    name="currentPassword"
                    value={passwordData.currentPassword}
                    onChange={handlePasswordChange}
                    required
                  />
                </FormGroup>
                
                <FormGroup>
                  <Label>New Password</Label>
                  <Input
                    type="password"
                    name="newPassword"
                    value={passwordData.newPassword}
                    onChange={handlePasswordChange}
                    required
                  />
                </FormGroup>
                
                <FormGroup>
                  <Label>Confirm New Password</Label>
                  <Input
                    type="password"
                    name="confirmPassword"
                    value={passwordData.confirmPassword}
                    onChange={handlePasswordChange}
                    required
                  />
                </FormGroup>
                
                <ActionButton type="submit">Update Password</ActionButton>
              </Form>
              
              <DangerZone>
                <SectionTitle>Danger Zone</SectionTitle>
                <DangerText>
                  Once you delete your account, there is no going back. Please be certain.
                </DangerText>
                <DangerButton onClick={handleDeleteAccount}>
                  Delete Account
                </DangerButton>
              </DangerZone>
            </TabPanel>
          )}

          {activeTab === 'notifications' && (
            <TabPanel>
              <SectionTitle>Notification Preferences</SectionTitle>
              <NotificationsList>
                <NotificationItem>
                  <NotificationInfo>
                    <NotificationLabel>Email Notifications</NotificationLabel>
                    <NotificationDescription>
                      Receive important updates via email
                    </NotificationDescription>
                  </NotificationInfo>
                  <Toggle
                    checked={notifications.emailNotifications}
                    onChange={() => handleNotificationChange('emailNotifications')}
                  />
                </NotificationItem>
                
                <NotificationItem>
                  <NotificationInfo>
                    <NotificationLabel>SMS Notifications</NotificationLabel>
                    <NotificationDescription>
                      Receive urgent alerts via SMS
                    </NotificationDescription>
                  </NotificationInfo>
                  <Toggle
                    checked={notifications.smsNotifications}
                    onChange={() => handleNotificationChange('smsNotifications')}
                  />
                </NotificationItem>
                
                <NotificationItem>
                  <NotificationInfo>
                    <NotificationLabel>Appointment Reminders</NotificationLabel>
                    <NotificationDescription>
                      Get reminded about upcoming appointments
                    </NotificationDescription>
                  </NotificationInfo>
                  <Toggle
                    checked={notifications.appointmentReminders}
                    onChange={() => handleNotificationChange('appointmentReminders')}
                  />
                </NotificationItem>
                
                <NotificationItem>
                  <NotificationInfo>
                    <NotificationLabel>System Updates</NotificationLabel>
                    <NotificationDescription>
                      Receive notifications about system maintenance
                    </NotificationDescription>
                  </NotificationInfo>
                  <Toggle
                    checked={notifications.systemUpdates}
                    onChange={() => handleNotificationChange('systemUpdates')}
                  />
                </NotificationItem>
              </NotificationsList>
            </TabPanel>
          )}

          {activeTab === 'privacy' && (
            <TabPanel>
              <SectionTitle>Privacy Settings</SectionTitle>
              <PrivacySection>
                <PrivacyItem>
                  <PrivacyLabel>Data Export</PrivacyLabel>
                  <PrivacyDescription>
                    Download a copy of your personal data
                  </PrivacyDescription>
                  <ActionButton>Export Data</ActionButton>
                </PrivacyItem>
                
                <PrivacyItem>
                  <PrivacyLabel>Data Sharing</PrivacyLabel>
                  <PrivacyDescription>
                    Control how your data is shared with healthcare providers
                  </PrivacyDescription>
                  <ActionButton>Manage Sharing</ActionButton>
                </PrivacyItem>
              </PrivacySection>
            </TabPanel>
          )}
        </TabContent>
      </SettingsCard>
    </Container>
  );
};

// Styled Components
const Container = styled.div`
  padding: 2rem;
  max-width: 1000px;
  margin: 0 auto;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
`;

const BackButton = styled.button`
  background: transparent;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 0.5rem 1rem;
  color: #666;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background-color: #f9f9f9;
    color: #333;
  }
`;

const Title = styled.h1`
  font-size: 1.8rem;
  color: #333;
`;

const SettingsCard = styled.div`
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  overflow: hidden;
`;

const TabNavigation = styled.div`
  display: flex;
  border-bottom: 1px solid #eee;
`;

const Tab = styled.button`
  flex: 1;
  padding: 1rem 1.5rem;
  border: none;
  background: ${props => props.active ? '#f8f9fa' : 'transparent'};
  color: ${props => props.active ? '#3a7bd5' : '#666'};
  border-bottom: 2px solid ${props => props.active ? '#3a7bd5' : 'transparent'};
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background-color: #f8f9fa;
    color: #3a7bd5;
  }
`;

const TabContent = styled.div`
  padding: 2rem;
`;

const TabPanel = styled.div``;

const SectionTitle = styled.h2`
  font-size: 1.3rem;
  color: #333;
  margin-bottom: 1.5rem;
`;

const InfoGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const InfoItem = styled.div``;

const InfoLabel = styled.div`
  font-size: 0.9rem;
  color: #888;
  margin-bottom: 0.3rem;
`;

const InfoValue = styled.div`
  font-size: 1rem;
  color: #333;
  font-weight: 500;
`;

const Form = styled.form`
  margin-bottom: 2rem;
`;

const FormGroup = styled.div`
  margin-bottom: 1.5rem;
`;

const Label = styled.label`
  display: block;
  margin-bottom: 0.5rem;
  color: #333;
  font-weight: 500;
`;

const Input = styled.input`
  width: 100%;
  max-width: 400px;
  padding: 0.8rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.2s ease;
  
  &:focus {
    outline: none;
    border-color: #3a7bd5;
  }
`;

const ActionSection = styled.div`
  margin-top: 2rem;
`;

const ActionButton = styled.button`
  background: linear-gradient(135deg, #3a7bd5, #00d2ff);
  color: white;
  border: none;
  border-radius: 8px;
  padding: 0.8rem 1.5rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }
`;

const DangerZone = styled.div`
  margin-top: 3rem;
  padding-top: 2rem;
  border-top: 1px solid #eee;
`;

const DangerText = styled.p`
  color: #666;
  margin-bottom: 1rem;
`;

const DangerButton = styled.button`
  background: #e74c3c;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 0.8rem 1.5rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: #c0392b;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(231, 76, 60, 0.3);
  }
`;

const NotificationsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const NotificationItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border: 1px solid #eee;
  border-radius: 8px;
`;

const NotificationInfo = styled.div``;

const NotificationLabel = styled.div`
  font-weight: 500;
  color: #333;
  margin-bottom: 0.3rem;
`;

const NotificationDescription = styled.div`
  font-size: 0.9rem;
  color: #666;
`;

const Toggle = styled.input.attrs({ type: 'checkbox' })`
  width: 50px;
  height: 25px;
  appearance: none;
  background: ${props => props.checked ? '#3a7bd5' : '#ccc'};
  border-radius: 25px;
  position: relative;
  cursor: pointer;
  transition: background 0.2s ease;
  
  &:before {
    content: '';
    position: absolute;
    width: 21px;
    height: 21px;
    border-radius: 50%;
    background: white;
    top: 2px;
    left: ${props => props.checked ? '27px' : '2px'};
    transition: left 0.2s ease;
  }
`;

const PrivacySection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const PrivacyItem = styled.div`
  padding: 1.5rem;
  border: 1px solid #eee;
  border-radius: 8px;
`;

const PrivacyLabel = styled.div`
  font-weight: 500;
  color: #333;
  margin-bottom: 0.5rem;
`;

const PrivacyDescription = styled.div`
  font-size: 0.9rem;
  color: #666;
  margin-bottom: 1rem;
`;

const LoadingContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 50vh;
  font-size: 1.2rem;
  color: #666;
`;

const ErrorContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 50vh;
  font-size: 1.2rem;
  color: #e74c3c;
`;

export default Settings;