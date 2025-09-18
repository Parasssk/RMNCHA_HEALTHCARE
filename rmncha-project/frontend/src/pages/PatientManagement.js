import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import axios from 'axios';

const PatientManagement = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newPatient, setNewPatient] = useState({
    name: '',
    age: '',
    gender: 'female',
    phone: '',
    address: '',
    medicalHistory: ''
  });

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/patients', {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Extract the data array from the response
      setPatients(response.data.data || []);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching patients:', err);
      if (err.response?.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return;
      }
      setError('Failed to load patients. Please try again.');
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const filteredPatients = patients.filter(patient => {
    const firstName = patient.user?.profile?.firstName?.toLowerCase() || '';
    const lastName = patient.user?.profile?.lastName?.toLowerCase() || '';
    const fullName = `${firstName} ${lastName}`.trim();
    const phone = patient.user?.profile?.phone || '';
    const searchLower = searchTerm.toLowerCase();
    
    return fullName.includes(searchLower) || phone.includes(searchTerm);
  });

  const handleSelectPatient = (patient) => {
    setSelectedPatient(patient);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewPatient({
      ...newPatient,
      [name]: value
    });
  };

  const handleAddPatient = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      
      // First create a user account for the patient
      const userData = {
        username: `patient_${Date.now()}`, // Generate unique username
        email: `patient_${Date.now()}@temp.com`, // Temporary email
        password: 'tempPassword123', // Temporary password
        role: 'patient',
        profile: {
           firstName: newPatient.name.split(' ')[0] || newPatient.name,
           lastName: newPatient.name.split(' ').length > 1 ? newPatient.name.split(' ').slice(1).join(' ') : 'Patient',
          phone: newPatient.phone,
          dateOfBirth: new Date(new Date().getFullYear() - parseInt(newPatient.age), 0, 1),
          gender: newPatient.gender,
          address: {
            street: newPatient.address,
            city: '',
            district: '',
            state: '',
            pincode: ''
          }
        }
      };
      
      const userResponse = await axios.post('/api/auth/register', userData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Then create the patient record with the user ID
       const patientData = {
         user: userResponse.data.user.id,
        medicalHistory: {
          allergies: [],
          chronicConditions: newPatient.medicalHistory ? [newPatient.medicalHistory] : [],
          medications: [],
          previousSurgeries: []
        }
      };
      
      await axios.post('/api/patients', patientData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setShowAddModal(false);
      setNewPatient({
        name: '',
        age: '',
        gender: 'female',
        phone: '',
        address: '',
        medicalHistory: ''
      });
      fetchPatients();
    } catch (err) {
      console.error('Error adding patient:', err);
      if (err.response?.data?.message) {
        setError(`Failed to add patient: ${err.response.data.message}`);
      } else {
        setError('Failed to add patient. Please try again.');
      }
    }
  };

  return (
    <Container>
      <Header>
        <Title>Patient Management</Title>
        <ActionButtons>
          <SearchBar>
            <SearchIcon>🔍</SearchIcon>
            <SearchInput 
              type="text" 
              placeholder="Search patients..." 
              value={searchTerm}
              onChange={handleSearch}
            />
          </SearchBar>
          <AddButton onClick={() => setShowAddModal(true)}>
            Add New Patient
          </AddButton>
        </ActionButtons>
      </Header>

      {loading ? (
        <LoadingMessage>Loading patients...</LoadingMessage>
      ) : error ? (
        <ErrorMessage>{error}</ErrorMessage>
      ) : (
        <ContentContainer>
          <PatientsList>
            {filteredPatients.length > 0 ? (
              filteredPatients.map(patient => (
                <PatientCard 
                  key={patient._id}
                  onClick={() => handleSelectPatient(patient)}
                  selected={selectedPatient?._id === patient._id}
                >
                  <PatientAvatar>{patient.user?.profile?.firstName?.charAt(0) || '?'}</PatientAvatar>
                  <PatientInfo>
                    <PatientName>{patient.user?.profile?.firstName} {patient.user?.profile?.lastName}</PatientName>
                    <PatientDetailsText>
                      {patient.user?.profile?.dateOfBirth ? new Date().getFullYear() - new Date(patient.user.profile.dateOfBirth).getFullYear() : 'N/A'} years • {patient.user?.profile?.gender || 'N/A'}
                    </PatientDetailsText>
                    <PatientContact>{patient.user?.profile?.phone || 'N/A'}</PatientContact>
                  </PatientInfo>
                </PatientCard>
              ))
            ) : (
              <NoResults>No patients found matching "{searchTerm}"</NoResults>
            )}
          </PatientsList>

          <PatientDetailsPanel>
            {selectedPatient ? (
              <PatientProfile>
                <ProfileHeader>
                  <ProfileAvatar>{selectedPatient.user?.profile?.firstName?.charAt(0) || '?'}</ProfileAvatar>
                  <ProfileName>{selectedPatient.user?.profile?.firstName} {selectedPatient.user?.profile?.lastName}</ProfileName>
                </ProfileHeader>
                
                <ProfileSection>
                  <SectionTitle>Personal Information</SectionTitle>
                  <InfoGrid>
                    <InfoItem>
                      <InfoLabel>Age</InfoLabel>
                      <InfoValue>{selectedPatient.user?.profile?.dateOfBirth ? new Date().getFullYear() - new Date(selectedPatient.user.profile.dateOfBirth).getFullYear() : 'N/A'} years</InfoValue>
                    </InfoItem>
                    <InfoItem>
                      <InfoLabel>Gender</InfoLabel>
                      <InfoValue>{selectedPatient.user?.profile?.gender || 'N/A'}</InfoValue>
                    </InfoItem>
                    <InfoItem>
                      <InfoLabel>Phone</InfoLabel>
                      <InfoValue>{selectedPatient.user?.profile?.phone || 'N/A'}</InfoValue>
                    </InfoItem>
                    <InfoItem>
                      <InfoLabel>Address</InfoLabel>
                      <InfoValue>{selectedPatient.user?.profile?.address?.street || 'N/A'}</InfoValue>
                    </InfoItem>
                  </InfoGrid>
                </ProfileSection>
                
                <ProfileSection>
                  <SectionTitle>Medical History</SectionTitle>
                  <MedicalHistoryText>
                    {selectedPatient.medicalHistory?.chronicConditions?.join(', ') || 'No medical history recorded.'}
                  </MedicalHistoryText>
                </ProfileSection>
                
                <ProfileSection>
                  <SectionTitle>Recent Appointments</SectionTitle>
                  <AppointmentsList>
                    <NoAppointments>No recent appointments found.</NoAppointments>
                  </AppointmentsList>
                </ProfileSection>
                
                <ButtonGroup>
                  <ActionButton primary>Edit Profile</ActionButton>
                  <ActionButton>Schedule Appointment</ActionButton>
                </ButtonGroup>
              </PatientProfile>
            ) : (
              <NoPatientSelected>
                <NoSelectionIcon>👈</NoSelectionIcon>
                <NoSelectionText>Select a patient to view details</NoSelectionText>
              </NoPatientSelected>
            )}
          </PatientDetailsPanel>
        </ContentContainer>
      )}

      {showAddModal && (
        <ModalOverlay>
          <Modal
            as={motion.div}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <ModalHeader>
              <ModalTitle>Add New Patient</ModalTitle>
              <CloseButton onClick={() => setShowAddModal(false)}>×</CloseButton>
            </ModalHeader>
            
            <ModalContent>
              <Form onSubmit={handleAddPatient}>
                <FormGroup>
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    type="text"
                    id="name"
                    name="name"
                    value={newPatient.name}
                    onChange={handleInputChange}
                    required
                  />
                </FormGroup>
                
                <FormRow>
                  <FormGroup>
                    <Label htmlFor="age">Age</Label>
                    <Input
                      type="number"
                      id="age"
                      name="age"
                      value={newPatient.age}
                      onChange={handleInputChange}
                      required
                    />
                  </FormGroup>
                  
                  <FormGroup>
                    <Label htmlFor="gender">Gender</Label>
                    <Select
                      id="gender"
                      name="gender"
                      value={newPatient.gender}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="female">Female</option>
                      <option value="male">Male</option>
                      <option value="other">Other</option>
                    </Select>
                  </FormGroup>
                </FormRow>
                
                <FormGroup>
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={newPatient.phone}
                    onChange={handleInputChange}
                    required
                  />
                </FormGroup>
                
                <FormGroup>
                  <Label htmlFor="address">Address</Label>
                  <Input
                    type="text"
                    id="address"
                    name="address"
                    value={newPatient.address}
                    onChange={handleInputChange}
                  />
                </FormGroup>
                
                <FormGroup>
                  <Label htmlFor="medicalHistory">Medical History</Label>
                  <Textarea
                    id="medicalHistory"
                    name="medicalHistory"
                    value={newPatient.medicalHistory}
                    onChange={handleInputChange}
                    rows="4"
                  />
                </FormGroup>
                
                <ButtonGroup>
                  <SubmitButton type="submit">Add Patient</SubmitButton>
                  <CancelButton type="button" onClick={() => setShowAddModal(false)}>
                    Cancel
                  </CancelButton>
                </ButtonGroup>
              </Form>
            </ModalContent>
          </Modal>
        </ModalOverlay>
      )}
    </Container>
  );
};

// Styled Components
const Container = styled.div`
  padding: 2rem;
  height: 100%;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
`;

const Title = styled.h1`
  font-size: 1.8rem;
  color: #333;
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 1rem;
`;

const SearchBar = styled.div`
  display: flex;
  align-items: center;
  background-color: white;
  border-radius: 8px;
  padding: 0.5rem 1rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
`;

const SearchIcon = styled.span`
  margin-right: 0.5rem;
  color: #666;
`;

const SearchInput = styled.input`
  border: none;
  outline: none;
  font-size: 0.9rem;
  width: 200px;
`;

const AddButton = styled.button`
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

const ContentContainer = styled.div`
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 2rem;
  height: calc(100vh - 150px);
`;

const PatientsList = styled.div`
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  overflow-y: auto;
  height: 100%;
`;

const PatientCard = styled.div`
  display: flex;
  align-items: center;
  padding: 1rem;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  background-color: ${props => props.selected ? '#f0f7ff' : 'transparent'};
  border-left: ${props => props.selected ? '4px solid #3a7bd5' : '4px solid transparent'};
  
  &:hover {
    background-color: ${props => props.selected ? '#f0f7ff' : '#f9f9f9'};
  }
  
  &:not(:last-child) {
    margin-bottom: 0.5rem;
  }
`;

const PatientAvatar = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #3a7bd5, #00d2ff);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  margin-right: 1rem;
`;

const PatientInfo = styled.div`
  flex: 1;
`;

const PatientName = styled.div`
  font-weight: 500;
  margin-bottom: 0.2rem;
`;

const PatientDetailsText = styled.div`
  font-size: 0.8rem;
  color: #666;
  margin-bottom: 0.2rem;
`;

const PatientContact = styled.div`
  font-size: 0.8rem;
  color: #888;
`;

const PatientDetailsPanel = styled.div`
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  overflow-y: auto;
  height: 100%;
`;

const NoResults = styled.div`
  text-align: center;
  padding: 2rem;
  color: #666;
`;

const NoPatientSelected = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #888;
`;

const NoSelectionIcon = styled.div`
  font-size: 3rem;
  margin-bottom: 1rem;
`;

const NoSelectionText = styled.div`
  font-size: 1.2rem;
`;

const PatientProfile = styled.div`
  padding: 2rem;
`;

const ProfileHeader = styled.div`
  display: flex;
  align-items: center;
  margin-bottom: 2rem;
`;

const ProfileAvatar = styled.div`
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

const ProfileName = styled.h2`
  font-size: 1.8rem;
  color: #333;
`;

const ProfileSection = styled.div`
  margin-bottom: 2rem;
`;

const SectionTitle = styled.h3`
  font-size: 1.2rem;
  color: #333;
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #eee;
`;

const InfoGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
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
`;

const MedicalHistoryText = styled.p`
  line-height: 1.6;
  color: #333;
`;

const AppointmentsList = styled.div``;

const NoAppointments = styled.div`
  text-align: center;
  padding: 1rem;
  color: #888;
  background-color: #f9f9f9;
  border-radius: 8px;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: 2rem;
`;

const ActionButton = styled.button`
  background: ${props => props.primary ? 'linear-gradient(135deg, #3a7bd5, #00d2ff)' : 'white'};
  color: ${props => props.primary ? 'white' : '#3a7bd5'};
  border: ${props => props.primary ? 'none' : '1px solid #3a7bd5'};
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

const LoadingMessage = styled.div`
  text-align: center;
  padding: 2rem;
  color: #3a7bd5;
  font-size: 1.2rem;
`;

const ErrorMessage = styled.div`
  text-align: center;
  padding: 2rem;
  color: #e74c3c;
  font-size: 1.2rem;
`;

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;

const Modal = styled.div`
  background: white;
  border-radius: 12px;
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #eee;
`;

const ModalTitle = styled.h2`
  font-size: 1.5rem;
  color: #333;
`;

const CloseButton = styled.button`
  background: transparent;
  border: none;
  font-size: 1.8rem;
  cursor: pointer;
  color: #888;
  
  &:hover {
    color: #333;
  }
`;

const ModalContent = styled.div`
  padding: 1.5rem;
`;

const Form = styled.form``;

const FormGroup = styled.div`
  margin-bottom: 1.5rem;
`;

const FormRow = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
`;

const Label = styled.label`
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #333;
`;

const Input = styled.input`
  width: 100%;
  padding: 0.8rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 1rem;
  
  &:focus {
    outline: none;
    border-color: #3a7bd5;
  }
`;

const Select = styled.select`
  width: 100%;
  padding: 0.8rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 1rem;
  background-color: white;
  
  &:focus {
    outline: none;
    border-color: #3a7bd5;
  }
`;

const Textarea = styled.textarea`
  width: 100%;
  padding: 0.8rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 1rem;
  resize: vertical;
  
  &:focus {
    outline: none;
    border-color: #3a7bd5;
  }
`;

const SubmitButton = styled.button`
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
  background: white;
  color: #666;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 0.8rem 1.5rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background-color: #f5f5f5;
  }
`;

export default PatientManagement;