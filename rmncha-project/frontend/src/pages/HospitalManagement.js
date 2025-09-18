import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import axios from 'axios';

const HospitalManagement = () => {
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedHospital, setSelectedHospital] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newHospital, setNewHospital] = useState({
    name: '',
    type: 'government',
    address: '',
    city: '',
    state: '',
    pincode: '',
    contactNumber: '',
    email: '',
    facilities: [],
    capacity: {
      beds: '',
      icu: '',
      ventilators: ''
    }
  });
  const [facilityInput, setFacilityInput] = useState('');

  useEffect(() => {
    fetchHospitals();
  }, []);

  const fetchHospitals = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      console.log('Fetching hospitals with token:', token ? 'Token exists' : 'No token');
      const response = await axios.get('/api/hospitals', {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('Hospitals API response:', response.data);
      console.log('Response structure - data:', response.data.data);
      console.log('Response structure - direct data:', response.data);
      // Extract the hospitals array from the response
      const hospitalData = response.data.hospitals || response.data.data || response.data || [];
      console.log('Extracted hospitalData:', hospitalData);
      console.log('Is hospitalData an array?', Array.isArray(hospitalData));
      console.log('Hospital count:', hospitalData.length || 0);
      // Ensure it's always an array
      const finalHospitals = Array.isArray(hospitalData) ? hospitalData : [];
      console.log('Final hospitals to set:', finalHospitals);
      setHospitals(finalHospitals);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching hospitals:', err);
      setError('Failed to load hospitals. Please try again.');
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const filteredHospitals = (Array.isArray(hospitals) ? hospitals : []).filter(hospital => 
    hospital.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    hospital.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    hospital.state?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelectHospital = (hospital) => {
    setSelectedHospital(hospital);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setNewHospital({
        ...newHospital,
        [parent]: {
          ...newHospital[parent],
          [child]: value
        }
      });
    } else {
      setNewHospital({
        ...newHospital,
        [name]: value
      });
    }
  };

  const handleAddFacility = () => {
    if (facilityInput.trim() !== '') {
      setNewHospital({
        ...newHospital,
        facilities: [...newHospital.facilities, facilityInput.trim()]
      });
      setFacilityInput('');
    }
  };

  const handleRemoveFacility = (index) => {
    const updatedFacilities = [...newHospital.facilities];
    updatedFacilities.splice(index, 1);
    setNewHospital({
      ...newHospital,
      facilities: updatedFacilities
    });
  };

  const handleAddHospital = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post('/api/hospitals', newHospital, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setShowAddModal(false);
      setNewHospital({
        name: '',
        type: 'government',
        address: '',
        city: '',
        state: '',
        pincode: '',
        contactNumber: '',
        email: '',
        facilities: [],
        capacity: {
          beds: '',
          icu: '',
          ventilators: ''
        }
      });
      fetchHospitals();
    } catch (err) {
      console.error('Error adding hospital:', err);
      setError('Failed to add hospital. Please try again.');
    }
  };

  return (
    <Container>
      <Header>
        <Title>Hospital Management</Title>
        <ActionButtons>
          <SearchBar>
            <SearchIcon>🔍</SearchIcon>
            <SearchInput 
              type="text" 
              placeholder="Search hospitals..." 
              value={searchTerm}
              onChange={handleSearch}
            />
          </SearchBar>
          <AddButton onClick={() => setShowAddModal(true)}>
            Add New Hospital
          </AddButton>
        </ActionButtons>
      </Header>

      {loading ? (
        <LoadingMessage>Loading hospitals...</LoadingMessage>
      ) : error ? (
        <ErrorMessage>{error}</ErrorMessage>
      ) : (
        <ContentContainer>
          <HospitalsList>
            {filteredHospitals.length > 0 ? (
              filteredHospitals.map(hospital => (
                <HospitalCard 
                  key={hospital._id}
                  onClick={() => handleSelectHospital(hospital)}
                  selected={selectedHospital?._id === hospital._id}
                >
                  <HospitalIcon>🏥</HospitalIcon>
                  <HospitalInfo>
                    <HospitalName>{hospital.name}</HospitalName>
                    <HospitalType>
                      {hospital.type === 'government' ? 'Government' : 'Private'}
                    </HospitalType>
                    <HospitalLocation>
                      {hospital.city}, {hospital.state}
                    </HospitalLocation>
                  </HospitalInfo>
                </HospitalCard>
              ))
            ) : (
              <NoResults>No hospitals found matching "{searchTerm}"</NoResults>
            )}
          </HospitalsList>

          <HospitalDetailsPanel>
            {selectedHospital ? (
              <HospitalProfile>
                <ProfileHeader>
                  <ProfileIcon>🏥</ProfileIcon>
                  <div>
                    <ProfileName>{selectedHospital.name}</ProfileName>
                    <ProfileType>
                      {selectedHospital.type === 'government' ? 'Government Hospital' : 'Private Hospital'}
                    </ProfileType>
                  </div>
                </ProfileHeader>
                
                <ProfileSection>
                  <SectionTitle>Contact Information</SectionTitle>
                  <InfoGrid>
                    <InfoItem>
                      <InfoLabel>Phone</InfoLabel>
                      <InfoValue>{selectedHospital.contactNumber || 'Not provided'}</InfoValue>
                    </InfoItem>
                    <InfoItem>
                      <InfoLabel>Email</InfoLabel>
                      <InfoValue>{selectedHospital.email || 'Not provided'}</InfoValue>
                    </InfoItem>
                  </InfoGrid>
                </ProfileSection>
                
                <ProfileSection>
                  <SectionTitle>Address</SectionTitle>
                  <AddressBlock>
                    {selectedHospital.address}<br />
                    {selectedHospital.city}, {selectedHospital.state}<br />
                    {selectedHospital.pincode}
                  </AddressBlock>
                </ProfileSection>
                
                <ProfileSection>
                  <SectionTitle>Capacity</SectionTitle>
                  <CapacityGrid>
                    <CapacityItem>
                      <CapacityValue>{selectedHospital.capacity?.beds || '0'}</CapacityValue>
                      <CapacityLabel>Beds</CapacityLabel>
                    </CapacityItem>
                    <CapacityItem>
                      <CapacityValue>{selectedHospital.capacity?.icu || '0'}</CapacityValue>
                      <CapacityLabel>ICU Units</CapacityLabel>
                    </CapacityItem>
                    <CapacityItem>
                      <CapacityValue>{selectedHospital.capacity?.ventilators || '0'}</CapacityValue>
                      <CapacityLabel>Ventilators</CapacityLabel>
                    </CapacityItem>
                  </CapacityGrid>
                </ProfileSection>
                
                <ProfileSection>
                  <SectionTitle>Facilities</SectionTitle>
                  {selectedHospital.facilities && selectedHospital.facilities.length > 0 ? (
                    <FacilitiesList>
                      {selectedHospital.facilities.map((facility, index) => (
                        <FacilityTag key={index}>{facility}</FacilityTag>
                      ))}
                    </FacilitiesList>
                  ) : (
                    <NoFacilities>No facilities listed</NoFacilities>
                  )}
                </ProfileSection>
                
                <ButtonGroup>
                  <ActionButton primary>Edit Hospital</ActionButton>
                  <ActionButton>View Staff</ActionButton>
                  <ActionButton>View Patients</ActionButton>
                </ButtonGroup>
              </HospitalProfile>
            ) : (
              <NoHospitalSelected>
                <NoSelectionIcon>👈</NoSelectionIcon>
                <NoSelectionText>Select a hospital to view details</NoSelectionText>
              </NoHospitalSelected>
            )}
          </HospitalDetailsPanel>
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
              <ModalTitle>Add New Hospital</ModalTitle>
              <CloseButton onClick={() => setShowAddModal(false)}>×</CloseButton>
            </ModalHeader>
            
            <ModalContent>
              <Form onSubmit={handleAddHospital}>
                <FormGroup>
                  <Label htmlFor="name">Hospital Name</Label>
                  <Input
                    type="text"
                    id="name"
                    name="name"
                    value={newHospital.name}
                    onChange={handleInputChange}
                    required
                  />
                </FormGroup>
                
                <FormGroup>
                  <Label htmlFor="type">Hospital Type</Label>
                  <Select
                    id="type"
                    name="type"
                    value={newHospital.type}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="government">Government</option>
                    <option value="private">Private</option>
                  </Select>
                </FormGroup>
                
                <FormGroup>
                  <Label htmlFor="address">Address</Label>
                  <Input
                    type="text"
                    id="address"
                    name="address"
                    value={newHospital.address}
                    onChange={handleInputChange}
                    required
                  />
                </FormGroup>
                
                <FormRow>
                  <FormGroup>
                    <Label htmlFor="city">City</Label>
                    <Input
                      type="text"
                      id="city"
                      name="city"
                      value={newHospital.city}
                      onChange={handleInputChange}
                      required
                    />
                  </FormGroup>
                  
                  <FormGroup>
                    <Label htmlFor="state">State</Label>
                    <Input
                      type="text"
                      id="state"
                      name="state"
                      value={newHospital.state}
                      onChange={handleInputChange}
                      required
                    />
                  </FormGroup>
                </FormRow>
                
                <FormRow>
                  <FormGroup>
                    <Label htmlFor="pincode">Pincode</Label>
                    <Input
                      type="text"
                      id="pincode"
                      name="pincode"
                      value={newHospital.pincode}
                      onChange={handleInputChange}
                      required
                    />
                  </FormGroup>
                  
                  <FormGroup>
                    <Label htmlFor="contactNumber">Contact Number</Label>
                    <Input
                      type="tel"
                      id="contactNumber"
                      name="contactNumber"
                      value={newHospital.contactNumber}
                      onChange={handleInputChange}
                      required
                    />
                  </FormGroup>
                </FormRow>
                
                <FormGroup>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    type="email"
                    id="email"
                    name="email"
                    value={newHospital.email}
                    onChange={handleInputChange}
                    required
                  />
                </FormGroup>
                
                <FormSection>
                  <SectionLabel>Capacity</SectionLabel>
                  
                  <FormRow>
                    <FormGroup>
                      <Label htmlFor="capacity.beds">Total Beds</Label>
                      <Input
                        type="number"
                        id="capacity.beds"
                        name="capacity.beds"
                        value={newHospital.capacity.beds}
                        onChange={handleInputChange}
                        required
                      />
                    </FormGroup>
                    
                    <FormGroup>
                      <Label htmlFor="capacity.icu">ICU Units</Label>
                      <Input
                        type="number"
                        id="capacity.icu"
                        name="capacity.icu"
                        value={newHospital.capacity.icu}
                        onChange={handleInputChange}
                        required
                      />
                    </FormGroup>
                  </FormRow>
                  
                  <FormGroup>
                    <Label htmlFor="capacity.ventilators">Ventilators</Label>
                    <Input
                      type="number"
                      id="capacity.ventilators"
                      name="capacity.ventilators"
                      value={newHospital.capacity.ventilators}
                      onChange={handleInputChange}
                      required
                    />
                  </FormGroup>
                </FormSection>
                
                <FormSection>
                  <SectionLabel>Facilities</SectionLabel>
                  
                  <FacilityInputGroup>
                    <FacilityInput
                      type="text"
                      placeholder="Add a facility (e.g., X-Ray, MRI, Pathology)"
                      value={facilityInput}
                      onChange={(e) => setFacilityInput(e.target.value)}
                    />
                    <FacilityAddButton type="button" onClick={handleAddFacility}>
                      Add
                    </FacilityAddButton>
                  </FacilityInputGroup>
                  
                  <FacilitiesContainer>
                    {newHospital.facilities.map((facility, index) => (
                      <FacilityChip key={index}>
                        {facility}
                        <RemoveFacility onClick={() => handleRemoveFacility(index)}>
                          ×
                        </RemoveFacility>
                      </FacilityChip>
                    ))}
                    {newHospital.facilities.length === 0 && (
                      <NoFacilitiesAdded>No facilities added yet</NoFacilitiesAdded>
                    )}
                  </FacilitiesContainer>
                </FormSection>
                
                <ButtonGroup>
                  <SubmitButton type="submit">Add Hospital</SubmitButton>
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

const HospitalsList = styled.div`
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  overflow-y: auto;
  height: 100%;
`;

const HospitalCard = styled.div`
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

const HospitalIcon = styled.div`
  font-size: 1.5rem;
  margin-right: 1rem;
`;

const HospitalInfo = styled.div`
  flex: 1;
`;

const HospitalName = styled.div`
  font-weight: 500;
  margin-bottom: 0.2rem;
`;

const HospitalType = styled.div`
  font-size: 0.8rem;
  color: #666;
  margin-bottom: 0.2rem;
`;

const HospitalLocation = styled.div`
  font-size: 0.8rem;
  color: #888;
`;

const HospitalDetailsPanel = styled.div`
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

const NoHospitalSelected = styled.div`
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

const HospitalProfile = styled.div`
  padding: 2rem;
`;

const ProfileHeader = styled.div`
  display: flex;
  align-items: center;
  margin-bottom: 2rem;
`;

const ProfileIcon = styled.div`
  font-size: 3rem;
  margin-right: 1.5rem;
  color: #3a7bd5;
`;

const ProfileName = styled.h2`
  font-size: 1.8rem;
  color: #333;
  margin-bottom: 0.3rem;
`;

const ProfileType = styled.div`
  font-size: 1rem;
  color: #666;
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

const AddressBlock = styled.div`
  line-height: 1.6;
  color: #333;
`;

const CapacityGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
`;

const CapacityItem = styled.div`
  background-color: #f9f9f9;
  border-radius: 8px;
  padding: 1rem;
  text-align: center;
`;

const CapacityValue = styled.div`
  font-size: 1.8rem;
  font-weight: 600;
  color: #3a7bd5;
  margin-bottom: 0.5rem;
`;

const CapacityLabel = styled.div`
  font-size: 0.9rem;
  color: #666;
`;

const FacilitiesList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
`;

const FacilityTag = styled.div`
  background-color: #f0f7ff;
  color: #3a7bd5;
  border-radius: 20px;
  padding: 0.4rem 0.8rem;
  font-size: 0.9rem;
`;

const NoFacilities = styled.div`
  color: #888;
  font-style: italic;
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

const FormSection = styled.div`
  margin-top: 2rem;
  margin-bottom: 2rem;
  border-top: 1px solid #eee;
  padding-top: 1.5rem;
`;

const SectionLabel = styled.h4`
  font-size: 1.1rem;
  color: #333;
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

const FacilityInputGroup = styled.div`
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
`;

const FacilityInput = styled.input`
  flex: 1;
  padding: 0.8rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 1rem;
  
  &:focus {
    outline: none;
    border-color: #3a7bd5;
  }
`;

const FacilityAddButton = styled.button`
  background: #3a7bd5;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 0 1rem;
  cursor: pointer;
`;

const FacilitiesContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  min-height: 50px;
  padding: 0.5rem;
  background-color: #f9f9f9;
  border-radius: 8px;
`;

const FacilityChip = styled.div`
  background-color: #e6f0ff;
  color: #3a7bd5;
  border-radius: 20px;
  padding: 0.4rem 0.8rem;
  font-size: 0.9rem;
  display: flex;
  align-items: center;
`;

const RemoveFacility = styled.span`
  margin-left: 0.5rem;
  cursor: pointer;
  font-weight: bold;
  
  &:hover {
    color: #e74c3c;
  }
`;

const NoFacilitiesAdded = styled.div`
  color: #888;
  font-style: italic;
  padding: 0.5rem;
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

export default HospitalManagement;