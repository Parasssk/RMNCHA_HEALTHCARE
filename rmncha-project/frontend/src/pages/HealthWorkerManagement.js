import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import axios from 'axios';

const HealthWorkerManagement = () => {
  const [healthWorkers, setHealthWorkers] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newWorker, setNewWorker] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    type: 'asha',
    designation: '',
    district: '',
    block: '',
    villages: '',
    hospitalId: '',
    salary: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      
      const [workersRes, hospitalsRes] = await Promise.all([
        axios.get('/api/health-workers', { headers }),
        axios.get('/api/hospitals', { headers })
      ]);
      
      setHealthWorkers(workersRes.data.data || []);
      setHospitals(hospitalsRes.data.hospitals || hospitalsRes.data.data || []);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching data:', err);
      if (err.response?.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return;
      }
      setError('Failed to load data. Please try again.');
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const filteredWorkers = healthWorkers.filter(worker => {
    const name = worker.name?.toLowerCase() || '';
    const workerId = worker.workerId?.toLowerCase() || '';
    const type = worker.type?.toLowerCase() || '';
    const searchLower = searchTerm.toLowerCase();
    
    return name.includes(searchLower) || workerId.includes(searchLower) || type.includes(searchLower);
  });

  const handleSelectWorker = (worker) => {
    setSelectedWorker(worker);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewWorker({
      ...newWorker,
      [name]: value
    });
  };

  const handleAddWorker = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      
      // First create a user account for the health worker
      const userData = {
        username: `${newWorker.type}_${Date.now()}`,
        email: newWorker.email,
        password: 'tempPassword123',
        role: 'health_worker',
        profile: {
          firstName: newWorker.firstName,
          lastName: newWorker.lastName,
          phone: newWorker.phone,
          dateOfBirth: new Date('1990-01-01'),
          gender: 'other',
          address: {
            street: '',
            city: newWorker.block,
            district: newWorker.district,
            state: 'Bihar',
            pincode: ''
          }
        }
      };
      
      const userResponse = await axios.post('/api/auth/register', userData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Then create the health worker record
      const workerData = {
        user: userResponse.data.user.id,
        workerId: `${newWorker.type.toUpperCase()}${Date.now()}`,
        type: newWorker.type,
        designation: newWorker.designation,
        workArea: {
          district: newWorker.district,
          block: newWorker.block,
          villages: newWorker.villages.split(',').map(v => v.trim()).filter(v => v)
        },
        employment: {
          status: 'active',
          joiningDate: new Date(),
          salary: parseInt(newWorker.salary) || 0
        },
        assignedHospital: newWorker.hospitalId || null
      };
      
      await axios.post('/api/health-workers', workerData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setShowAddModal(false);
      setNewWorker({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        type: 'asha',
        designation: '',
        district: '',
        block: '',
        villages: '',
        hospitalId: '',
        salary: ''
      });
      fetchData();
    } catch (err) {
      console.error('Error adding health worker:', err);
      setError(err.response?.data?.message || 'Failed to add health worker. Please try again.');
    }
  };

  const getWorkerTypeColor = (type) => {
    switch (type) {
      case 'asha': return '#e74c3c';
      case 'anm': return '#3498db';
      case 'lhv': return '#2ecc71';
      default: return '#95a5a6';
    }
  };

  if (loading) {
    return (
      <Container>
        <LoadingMessage>Loading health workers...</LoadingMessage>
      </Container>
    );
  }

  if (error) {
    return (
      <Container>
        <ErrorMessage>{error}</ErrorMessage>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <Title>Health Worker Management</Title>
        <ActionButtons>
          <SearchBar>
            <SearchIcon>🔍</SearchIcon>
            <SearchInput 
              type="text" 
              placeholder="Search health workers..." 
              value={searchTerm}
              onChange={handleSearch}
            />
          </SearchBar>
          <AddButton onClick={() => setShowAddModal(true)}>
            Add New Health Worker
          </AddButton>
        </ActionButtons>
      </Header>

      <Content>
        <WorkersList>
          <WorkersGrid>
            {filteredWorkers.map(worker => (
              <WorkerCard 
                key={worker._id}
                onClick={() => handleSelectWorker(worker)}
                selected={selectedWorker?._id === worker._id}
                as={motion.div}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <WorkerHeader>
                  <WorkerName>
                    {worker.name}
                  </WorkerName>
                  <WorkerType color={getWorkerTypeColor(worker.type)}>
                    {worker.type?.toUpperCase()}
                  </WorkerType>
                </WorkerHeader>
                <WorkerInfo>
                  <InfoItem>
                    <InfoLabel>Worker ID:</InfoLabel>
                    <InfoValue>{worker.workerId}</InfoValue>
                  </InfoItem>
                  <InfoItem>
                    <InfoLabel>Designation:</InfoLabel>
                    <InfoValue>{worker.designation}</InfoValue>
                  </InfoItem>
                  <InfoItem>
                    <InfoLabel>Work Area:</InfoLabel>
                    <InfoValue>{worker.workArea?.district}, {worker.workArea?.block}</InfoValue>
                  </InfoItem>
                  <InfoItem>
                    <InfoLabel>Hospital:</InfoLabel>
                    <InfoValue>{worker.assignedHospital?.name || 'Not assigned'}</InfoValue>
                  </InfoItem>
                </WorkerInfo>
              </WorkerCard>
            ))}
          </WorkersGrid>
        </WorkersList>

        {selectedWorker && (
          <WorkerDetails
            as={motion.div}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            <DetailsHeader>
              <DetailsTitle>Health Worker Details</DetailsTitle>
              <CloseButton onClick={() => setSelectedWorker(null)}>×</CloseButton>
            </DetailsHeader>
            
            <DetailsContent>
              <DetailSection>
                <SectionTitle>Personal Information</SectionTitle>
                <DetailItem>
                  <DetailLabel>Name:</DetailLabel>
                  <DetailValue>
                    {selectedWorker.name}
                  </DetailValue>
                </DetailItem>
                <DetailItem>
                  <DetailLabel>Email:</DetailLabel>
                  <DetailValue>{selectedWorker.user?.email || 'N/A'}</DetailValue>
                </DetailItem>
                <DetailItem>
                  <DetailLabel>Phone:</DetailLabel>
                  <DetailValue>{selectedWorker.user?.profile?.phone || 'N/A'}</DetailValue>
                </DetailItem>
              </DetailSection>

              <DetailSection>
                <SectionTitle>Work Information</SectionTitle>
                <DetailItem>
                  <DetailLabel>Worker ID:</DetailLabel>
                  <DetailValue>{selectedWorker.workerId}</DetailValue>
                </DetailItem>
                <DetailItem>
                  <DetailLabel>Type:</DetailLabel>
                  <DetailValue>{selectedWorker.type?.toUpperCase()}</DetailValue>
                </DetailItem>
                <DetailItem>
                  <DetailLabel>Designation:</DetailLabel>
                  <DetailValue>{selectedWorker.designation}</DetailValue>
                </DetailItem>
                <DetailItem>
                  <DetailLabel>Work Area:</DetailLabel>
                  <DetailValue>
                    District: {selectedWorker.workArea?.district}<br/>
                    Block: {selectedWorker.workArea?.block}<br/>
                    Villages: {selectedWorker.workArea?.villages?.join(', ')}
                  </DetailValue>
                </DetailItem>
              </DetailSection>

              <DetailSection>
                <SectionTitle>Employment Details</SectionTitle>
                <DetailItem>
                  <DetailLabel>Status:</DetailLabel>
                  <DetailValue>{selectedWorker.employment?.status}</DetailValue>
                </DetailItem>
                <DetailItem>
                  <DetailLabel>Join Date:</DetailLabel>
                  <DetailValue>
                    {selectedWorker.employment?.joinDate ? 
                      new Date(selectedWorker.employment.joinDate).toLocaleDateString() : 'N/A'}
                  </DetailValue>
                </DetailItem>
                <DetailItem>
                  <DetailLabel>Salary:</DetailLabel>
                  <DetailValue>₹{selectedWorker.employment?.salary || 0}</DetailValue>
                </DetailItem>
                <DetailItem>
                  <DetailLabel>Assigned Hospital:</DetailLabel>
                  <DetailValue>{selectedWorker.assignedHospital?.name || 'Not assigned'}</DetailValue>
                </DetailItem>
              </DetailSection>
            </DetailsContent>
          </WorkerDetails>
        )}
      </Content>

      {showAddModal && (
        <ModalOverlay onClick={() => setShowAddModal(false)}>
          <Modal
            onClick={(e) => e.stopPropagation()}
            as={motion.div}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <ModalHeader>
              <ModalTitle>Add New Health Worker</ModalTitle>
              <CloseButton onClick={() => setShowAddModal(false)}>×</CloseButton>
            </ModalHeader>
            
            <ModalContent>
              <Form onSubmit={handleAddWorker}>
                <FormRow>
                  <FormGroup>
                    <Label htmlFor="firstName">First Name</Label>
                    <Input
                      type="text"
                      id="firstName"
                      name="firstName"
                      value={newWorker.firstName}
                      onChange={handleInputChange}
                      required
                    />
                  </FormGroup>
                  
                  <FormGroup>
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input
                      type="text"
                      id="lastName"
                      name="lastName"
                      value={newWorker.lastName}
                      onChange={handleInputChange}
                      required
                    />
                  </FormGroup>
                </FormRow>

                <FormRow>
                  <FormGroup>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      type="email"
                      id="email"
                      name="email"
                      value={newWorker.email}
                      onChange={handleInputChange}
                      required
                    />
                  </FormGroup>
                  
                  <FormGroup>
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={newWorker.phone}
                      onChange={handleInputChange}
                      required
                    />
                  </FormGroup>
                </FormRow>

                <FormRow>
                  <FormGroup>
                    <Label htmlFor="type">Worker Type</Label>
                    <Select
                      id="type"
                      name="type"
                      value={newWorker.type}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="asha">ASHA Worker</option>
                      <option value="anm">ANM (Auxiliary Nurse Midwife)</option>
                      <option value="lhv">LHV (Lady Health Visitor)</option>
                    </Select>
                  </FormGroup>
                  
                  <FormGroup>
                    <Label htmlFor="designation">Designation</Label>
                    <Input
                      type="text"
                      id="designation"
                      name="designation"
                      value={newWorker.designation}
                      onChange={handleInputChange}
                      required
                    />
                  </FormGroup>
                </FormRow>

                <FormRow>
                  <FormGroup>
                    <Label htmlFor="district">District</Label>
                    <Input
                      type="text"
                      id="district"
                      name="district"
                      value={newWorker.district}
                      onChange={handleInputChange}
                      required
                    />
                  </FormGroup>
                  
                  <FormGroup>
                    <Label htmlFor="block">Block</Label>
                    <Input
                      type="text"
                      id="block"
                      name="block"
                      value={newWorker.block}
                      onChange={handleInputChange}
                      required
                    />
                  </FormGroup>
                </FormRow>

                <FormGroup>
                  <Label htmlFor="villages">Villages (comma-separated)</Label>
                  <Input
                    type="text"
                    id="villages"
                    name="villages"
                    value={newWorker.villages}
                    onChange={handleInputChange}
                    placeholder="Village1, Village2, Village3"
                  />
                </FormGroup>

                <FormRow>
                  <FormGroup>
                    <Label htmlFor="hospitalId">Assigned Hospital</Label>
                    <Select
                      id="hospitalId"
                      name="hospitalId"
                      value={newWorker.hospitalId}
                      onChange={handleInputChange}
                    >
                      <option value="">Select Hospital</option>
                      {(Array.isArray(hospitals) ? hospitals : []).map(hospital => (
                        <option key={hospital._id} value={hospital._id}>
                          {hospital.name}
                        </option>
                      ))}
                    </Select>
                  </FormGroup>
                  
                  <FormGroup>
                    <Label htmlFor="salary">Salary</Label>
                    <Input
                      type="number"
                      id="salary"
                      name="salary"
                      value={newWorker.salary}
                      onChange={handleInputChange}
                      placeholder="Monthly salary"
                    />
                  </FormGroup>
                </FormRow>

                <ButtonGroup>
                  <CancelButton type="button" onClick={() => setShowAddModal(false)}>
                    Cancel
                  </CancelButton>
                  <SubmitButton type="submit">
                    Add Health Worker
                  </SubmitButton>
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
  background-color: #f8f9fa;
  min-height: 100vh;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  gap: 1rem;
`;

const Title = styled.h1`
  font-size: 2rem;
  color: #333;
  margin: 0;
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 1rem;
  align-items: center;
  flex-wrap: wrap;
`;

const SearchBar = styled.div`
  position: relative;
  display: flex;
  align-items: center;
`;

const SearchIcon = styled.span`
  position: absolute;
  left: 1rem;
  color: #666;
  z-index: 1;
`;

const SearchInput = styled.input`
  padding: 0.8rem 1rem 0.8rem 2.5rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 1rem;
  width: 300px;
  
  &:focus {
    outline: none;
    border-color: #3a7bd5;
  }
`;

const AddButton = styled.button`
  background-color: #3a7bd5;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 0.8rem 1.5rem;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background-color: #2c5aa0;
  }
`;

const Content = styled.div`
  display: grid;
  grid-template-columns: 1fr 400px;
  gap: 2rem;
  
  @media (max-width: 1200px) {
    grid-template-columns: 1fr;
  }
`;

const WorkersList = styled.div`
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
`;

const WorkersGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1rem;
`;

const WorkerCard = styled.div`
  background: ${props => props.selected ? '#f0f7ff' : 'white'};
  border: 1px solid ${props => props.selected ? '#3a7bd5' : '#eee'};
  border-radius: 8px;
  padding: 1rem;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    border-color: #3a7bd5;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }
`;

const WorkerHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
`;

const WorkerName = styled.h3`
  margin: 0;
  color: #333;
  font-size: 1.1rem;
`;

const WorkerType = styled.span`
  background-color: ${props => props.color};
  color: white;
  padding: 0.3rem 0.6rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 500;
`;

const WorkerInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const InfoItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const InfoLabel = styled.span`
  font-size: 0.9rem;
  color: #666;
  font-weight: 500;
`;

const InfoValue = styled.span`
  font-size: 0.9rem;
  color: #333;
  text-align: right;
  max-width: 60%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const WorkerDetails = styled.div`
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  height: fit-content;
  position: sticky;
  top: 2rem;
`;

const DetailsHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #eee;
`;

const DetailsTitle = styled.h2`
  margin: 0;
  color: #333;
  font-size: 1.3rem;
`;

const CloseButton = styled.button`
  background: transparent;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #888;
  
  &:hover {
    color: #333;
  }
`;

const DetailsContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const DetailSection = styled.div``;

const SectionTitle = styled.h3`
  margin: 0 0 1rem 0;
  color: #333;
  font-size: 1.1rem;
  border-bottom: 1px solid #eee;
  padding-bottom: 0.5rem;
`;

const DetailItem = styled.div`
  margin-bottom: 0.8rem;
`;

const DetailLabel = styled.div`
  font-size: 0.9rem;
  color: #666;
  margin-bottom: 0.3rem;
  font-weight: 500;
`;

const DetailValue = styled.div`
  font-size: 1rem;
  color: #333;
  line-height: 1.4;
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
  max-width: 800px;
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
  margin: 0;
`;

const ModalContent = styled.div`
  padding: 1.5rem;
`;

const Form = styled.form``;

const FormRow = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
  margin-bottom: 1.5rem;
  
  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }
`;

const FormGroup = styled.div`
  margin-bottom: 1.5rem;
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

const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 2rem;
`;

const CancelButton = styled.button`
  background-color: #6c757d;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 0.8rem 1.5rem;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background-color: #5a6268;
  }
`;

const SubmitButton = styled.button`
  background-color: #3a7bd5;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 0.8rem 1.5rem;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background-color: #2c5aa0;
  }
`;

export default HealthWorkerManagement;