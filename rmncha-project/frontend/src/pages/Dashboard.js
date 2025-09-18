import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';

// Role-specific dashboard components
import PatientDashboard from './dashboards/PatientDashboard';
import HealthWorkerDashboard from './dashboards/HealthWorkerDashboard';
import HospitalDashboard from './dashboards/HospitalDashboard';
import AdminDashboard from './dashboards/AdminDashboard';

const Dashboard = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          navigate('/login');
          return;
        }

        const storedUser = JSON.parse(localStorage.getItem('user'));
        setUser(storedUser);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching user data:', err);
        setError('Failed to load user data. Please try logging in again.');
        setLoading(false);
      }
    };

    fetchUserData();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const renderDashboardByRole = () => {
    if (!user) return null;

    switch (user.role) {
      case 'patient':
        return <PatientDashboard user={user} />;
      case 'health_worker':
        return <HealthWorkerDashboard user={user} />;
      case 'hospital_admin':
        return <HospitalDashboard user={user} />;
      case 'admin':
        return <AdminDashboard user={user} />;
      default:
        return <div>Unknown role: {user.role}</div>;
    }
  };

  if (loading) {
    return <LoadingContainer>Loading your dashboard...</LoadingContainer>;
  }

  if (error) {
    return <ErrorContainer>{error}</ErrorContainer>;
  }

  return (
    <DashboardContainer>
      <Sidebar>
        <Logo>RMNCHA</Logo>
        <NavItems>
          <NavItem onClick={() => navigate('/dashboard')}>Dashboard</NavItem>
          <NavItem onClick={() => navigate('/profile')}>Profile</NavItem>
          {user?.role === 'patient' && <NavItem onClick={() => navigate('/appointments')}>Appointments</NavItem>}
          {user?.role === 'health_worker' && <NavItem onClick={() => navigate('/patients')}>Patients</NavItem>}
          {user?.role === 'hospital_admin' && <NavItem onClick={() => navigate('/hospitals')}>Staff</NavItem>}
          {user?.role === 'admin' && (
            <>
              <NavItem onClick={() => navigate('/patients')}>Patients</NavItem>
              <NavItem onClick={() => navigate('/health-workers')}>Health Workers</NavItem>
              <NavItem onClick={() => navigate('/hospitals')}>Hospitals</NavItem>
              <NavItem onClick={() => navigate('/appointments')}>Appointments</NavItem>
             </>
           )}
          <NavItem onClick={() => navigate('/schemes')}>Government Schemes</NavItem>
          <NavItem onClick={() => navigate('/settings')}>Settings</NavItem>
        </NavItems>
        <LogoutButton onClick={handleLogout}>Logout</LogoutButton>
      </Sidebar>
      
      <MainContent>
        <Header>
          <WelcomeText>
            Welcome, {user?.profile?.firstName || 'User'}!
          </WelcomeText>
          <UserProfile>
            <ProfilePic>{user?.profile?.firstName?.charAt(0) || 'U'}</ProfilePic>
          </UserProfile>
        </Header>
        
        <DashboardContent>
          {renderDashboardByRole()}
        </DashboardContent>
      </MainContent>
    </DashboardContainer>
  );
};

// Styled Components
const DashboardContainer = styled.div`
  display: flex;
  min-height: 100vh;
  background-color: #f5f7fa;
  font-family: 'Poppins', sans-serif;
`;

const Sidebar = styled.div`
  width: 250px;
  background: linear-gradient(180deg, #3a7bd5 0%, #00d2ff 100%);
  color: white;
  padding: 2rem 1rem;
  display: flex;
  flex-direction: column;
  box-shadow: 2px 0 10px rgba(0, 0, 0, 0.1);
`;

const Logo = styled.div`
  font-size: 1.8rem;
  font-weight: bold;
  margin-bottom: 3rem;
  text-align: center;
`;

const NavItems = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
`;

const NavItem = styled.div`
  padding: 0.8rem 1rem;
  margin-bottom: 0.5rem;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background-color: rgba(255, 255, 255, 0.2);
  }
`;

const LogoutButton = styled.button`
  padding: 0.8rem;
  background-color: rgba(255, 255, 255, 0.2);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-top: 2rem;
  
  &:hover {
    background-color: rgba(255, 255, 255, 0.3);
  }
`;

const MainContent = styled.div`
  flex: 1;
  padding: 2rem;
  overflow-y: auto;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
`;

const WelcomeText = styled.h1`
  font-size: 1.8rem;
  color: #333;
`;

const UserProfile = styled.div`
  display: flex;
  align-items: center;
`;

const ProfilePic = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: #3a7bd5;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
`;

const DashboardContent = styled.div`
  background-color: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
`;

const LoadingContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  font-size: 1.2rem;
  color: #3a7bd5;
`;

const ErrorContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  font-size: 1.2rem;
  color: #e74c3c;
`;

export default Dashboard;