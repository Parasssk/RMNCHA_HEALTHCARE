import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import axios from 'axios';

const Profile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: ''
  });
  const navigate = useNavigate();

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/auth/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUser(response.data);
      setFormData({
        firstName: response.data.profile?.firstName || '',
        lastName: response.data.profile?.lastName || '',
        email: response.data.email || '',
        phone: response.data.profile?.phone || '',
        address: response.data.profile?.address || ''
      });
    } catch (error) {
      setError('Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.put('/api/auth/profile', {
        profile: {
          firstName: formData.firstName,
          lastName: formData.lastName,
          phone: formData.phone,
          address: formData.address
        }
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setEditing(false);
      fetchUserProfile();
    } catch (error) {
      setError('Failed to update profile');
    }
  };

  if (loading) {
    return <LoadingContainer>Loading profile...</LoadingContainer>;
  }

  if (error) {
    return <ErrorContainer>{error}</ErrorContainer>;
  }

  return (
    <Container>
      <Header>
        <BackButton onClick={() => navigate('/dashboard')}>← Back to Dashboard</BackButton>
        <Title>My Profile</Title>
        <EditButton onClick={() => setEditing(!editing)}>
          {editing ? 'Cancel' : 'Edit Profile'}
        </EditButton>
      </Header>

      <ProfileCard>
        <ProfileHeader>
          <Avatar>
            {user?.profile?.firstName?.charAt(0) || user?.username?.charAt(0) || 'U'}
          </Avatar>
          <UserInfo>
            <UserName>
              {user?.profile?.firstName} {user?.profile?.lastName || user?.username}
            </UserName>
            <UserRole>{user?.role?.replace('_', ' ').toUpperCase()}</UserRole>
          </UserInfo>
        </ProfileHeader>

        {editing ? (
          <Form onSubmit={handleSave}>
            <FormGroup>
              <Label>First Name</Label>
              <Input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleInputChange}
                required
              />
            </FormGroup>

            <FormGroup>
              <Label>Last Name</Label>
              <Input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleInputChange}
                required
              />
            </FormGroup>

            <FormGroup>
              <Label>Email</Label>
              <Input
                type="email"
                value={formData.email}
                disabled
              />
            </FormGroup>

            <FormGroup>
              <Label>Phone</Label>
              <Input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
              />
            </FormGroup>

            <FormGroup>
              <Label>Address</Label>
              <TextArea
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                rows={3}
              />
            </FormGroup>

            <ButtonGroup>
              <SaveButton type="submit">Save Changes</SaveButton>
              <CancelButton type="button" onClick={() => setEditing(false)}>
                Cancel
              </CancelButton>
            </ButtonGroup>
          </Form>
        ) : (
          <ProfileDetails>
            <DetailSection>
              <DetailLabel>Email</DetailLabel>
              <DetailValue>{user?.email}</DetailValue>
            </DetailSection>

            <DetailSection>
              <DetailLabel>Phone</DetailLabel>
              <DetailValue>{user?.profile?.phone || 'Not provided'}</DetailValue>
            </DetailSection>

            <DetailSection>
              <DetailLabel>Address</DetailLabel>
              <DetailValue>{user?.profile?.address || 'Not provided'}</DetailValue>
            </DetailSection>

            <DetailSection>
              <DetailLabel>Role</DetailLabel>
              <DetailValue>{user?.role?.replace('_', ' ').toUpperCase()}</DetailValue>
            </DetailSection>

            <DetailSection>
              <DetailLabel>Member Since</DetailLabel>
              <DetailValue>
                {new Date(user?.createdAt).toLocaleDateString()}
              </DetailValue>
            </DetailSection>
          </ProfileDetails>
        )}
      </ProfileCard>
    </Container>
  );
};

// Styled Components
const Container = styled.div`
  padding: 2rem;
  max-width: 800px;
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

const EditButton = styled.button`
  background: linear-gradient(135deg, #3a7bd5, #00d2ff);
  color: white;
  border: none;
  border-radius: 8px;
  padding: 0.5rem 1.2rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }
`;

const ProfileCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
`;

const ProfileHeader = styled.div`
  display: flex;
  align-items: center;
  margin-bottom: 2rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid #eee;
`;

const Avatar = styled.div`
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(135deg, #3a7bd5, #00d2ff);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  font-weight: bold;
  margin-right: 1.5rem;
`;

const UserInfo = styled.div``;

const UserName = styled.h2`
  font-size: 1.5rem;
  color: #333;
  margin-bottom: 0.5rem;
`;

const UserRole = styled.div`
  color: #666;
  font-size: 0.9rem;
  background-color: #f0f0f0;
  padding: 0.3rem 0.8rem;
  border-radius: 20px;
  display: inline-block;
`;

const Form = styled.form``;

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
  padding: 0.8rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.2s ease;
  
  &:focus {
    outline: none;
    border-color: #3a7bd5;
  }
  
  &:disabled {
    background-color: #f5f5f5;
    color: #666;
  }
`;

const TextArea = styled.textarea`
  width: 100%;
  padding: 0.8rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 1rem;
  resize: vertical;
  transition: border-color 0.2s ease;
  
  &:focus {
    outline: none;
    border-color: #3a7bd5;
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: 2rem;
`;

const SaveButton = styled.button`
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

const CancelButton = styled.button`
  background: transparent;
  color: #666;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 0.8rem 1.5rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background-color: #f9f9f9;
    color: #333;
  }
`;

const ProfileDetails = styled.div``;

const DetailSection = styled.div`
  margin-bottom: 1.5rem;
`;

const DetailLabel = styled.div`
  font-size: 0.9rem;
  color: #888;
  margin-bottom: 0.3rem;
`;

const DetailValue = styled.div`
  font-size: 1rem;
  color: #333;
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

export default Profile;