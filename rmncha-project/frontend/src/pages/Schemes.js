import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import axios from 'axios';

const Schemes = () => {
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedScheme, setSelectedScheme] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [eligibilityResults, setEligibilityResults] = useState({});

  // Mock schemes data - in real app this would come from API
  const mockSchemes = [
    {
      id: 1,
      name: 'Janani Suraksha Yojana (JSY)',
      category: 'Maternal Health',
      description: 'Cash assistance to pregnant women for institutional delivery',
      benefits: [
        'Cash incentive of ₹1,400 for rural areas',
        'Cash incentive of ₹1,000 for urban areas',
        'Free delivery care',
        'Post-delivery care for mother and child'
      ],
      eligibility: {
        age: { min: 18, max: 45 },
        income: { max: 120000 },
        pregnancy: true,
        bpl: false // Below Poverty Line not mandatory
      },
      documents: [
        'Pregnancy registration card',
        'Aadhar card',
        'Bank account details',
        'Income certificate'
      ],
      applicationProcess: [
        'Register pregnancy at nearest health center',
        'Complete ANC checkups',
        'Deliver at registered health facility',
        'Submit required documents',
        'Receive cash incentive within 7 days'
      ]
    },
    {
      id: 2,
      name: 'Pradhan Mantri Matru Vandana Yojana (PMMVY)',
      category: 'Maternal Health',
      description: 'Maternity benefit program for pregnant and lactating mothers',
      benefits: [
        '₹5,000 cash incentive in three installments',
        'First installment: ₹1,000 on early registration',
        'Second installment: ₹2,000 after 6 months of pregnancy',
        'Third installment: ₹2,000 after child birth and vaccination'
      ],
      eligibility: {
        age: { min: 19, max: 40 },
        income: { max: 200000 },
        pregnancy: true,
        firstChild: true
      },
      documents: [
        'MCP card',
        'Aadhar card',
        'Bank account passbook',
        'Institutional delivery certificate'
      ],
      applicationProcess: [
        'Register at Anganwadi Center or Health facility',
        'Submit application with documents',
        'Complete health checkups as scheduled',
        'Receive installments based on milestones'
      ]
    },
    {
      id: 3,
      name: 'Rashtriya Bal Swasthya Karyakram (RBSK)',
      category: 'Child Health',
      description: 'Child health screening and early intervention services',
      benefits: [
        'Free health screening for children 0-18 years',
        'Early detection of birth defects',
        'Free treatment for identified conditions',
        'Referral services to higher centers'
      ],
      eligibility: {
        age: { min: 0, max: 18 },
        income: null, // Universal coverage
        child: true
      },
      documents: [
        'Birth certificate',
        'Aadhar card (if available)',
        'Immunization card'
      ],
      applicationProcess: [
        'Visit nearest health center',
        'Register for screening',
        'Attend scheduled screening sessions',
        'Follow up treatment if required'
      ]
    },
    {
      id: 4,
      name: 'Integrated Child Development Services (ICDS)',
      category: 'Child Development',
      description: 'Comprehensive package of services for children and mothers',
      benefits: [
        'Supplementary nutrition for children 0-6 years',
        'Pre-school education for 3-6 years',
        'Nutrition and health education',
        'Immunization and health checkups',
        'Referral services'
      ],
      eligibility: {
        age: { min: 0, max: 6 },
        income: null, // Universal for children
        child: true
      },
      documents: [
        'Birth certificate',
        'Aadhar card',
        'Residence proof'
      ],
      applicationProcess: [
        'Visit nearest Anganwadi Center',
        'Register child with Anganwadi Worker',
        'Submit required documents',
        'Regular participation in center activities'
      ]
    },
    {
      id: 5,
      name: 'Ayushman Bharat - Pradhan Mantri Jan Arogya Yojana',
      category: 'Health Insurance',
      description: 'Health insurance coverage for economically vulnerable families',
      benefits: [
        'Health coverage up to ₹5 lakh per family per year',
        'Cashless treatment at empaneled hospitals',
        'Coverage for pre and post hospitalization',
        'No cap on family size and age'
      ],
      eligibility: {
        income: { max: 100000 },
        secc: true, // SECC database inclusion
        bpl: true
      },
      documents: [
        'Aadhar card',
        'Ration card',
        'SECC verification',
        'Income certificate'
      ],
      applicationProcess: [
        'Check eligibility in SECC database',
        'Visit Common Service Center',
        'Generate Ayushman Bharat card',
        'Use card at empaneled hospitals'
      ]
    }
  ];

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setSchemes(mockSchemes);
      setLoading(false);
    }, 1000);

    // Get user profile for eligibility checking
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    setUserProfile(user);
  }, []);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const filteredSchemes = schemes.filter(scheme => {
    const searchLower = searchTerm.toLowerCase();
    return (
      scheme.name.toLowerCase().includes(searchLower) ||
      scheme.category.toLowerCase().includes(searchLower) ||
      scheme.description.toLowerCase().includes(searchLower)
    );
  });

  const checkEligibility = (scheme) => {
    if (!userProfile?.profile) {
      return { eligible: false, reasons: ['Profile information not available'] };
    }

    const reasons = [];
    let eligible = true;

    // Check age eligibility
    if (scheme.eligibility.age) {
      const userAge = calculateAge(userProfile.profile.dateOfBirth);
      if (userAge < scheme.eligibility.age.min || userAge > scheme.eligibility.age.max) {
        eligible = false;
        reasons.push(`Age must be between ${scheme.eligibility.age.min} and ${scheme.eligibility.age.max} years`);
      }
    }

    // Check income eligibility
    if (scheme.eligibility.income?.max) {
      // This would typically come from user profile or separate income verification
      // For demo purposes, we'll assume income is available
      const assumedIncome = 150000; // This should come from user data
      if (assumedIncome > scheme.eligibility.income.max) {
        eligible = false;
        reasons.push(`Annual income must be below ₹${scheme.eligibility.income.max.toLocaleString()}`);
      }
    }

    // Check gender-specific eligibility
    if (scheme.eligibility.pregnancy && userProfile.profile.gender !== 'female') {
      eligible = false;
      reasons.push('This scheme is only for pregnant women');
    }

    if (eligible) {
      reasons.push('You are eligible for this scheme!');
    }

    return { eligible, reasons };
  };

  const calculateAge = (dateOfBirth) => {
    if (!dateOfBirth) return 0;
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const handleSelectScheme = (scheme) => {
    setSelectedScheme(scheme);
    const eligibility = checkEligibility(scheme);
    setEligibilityResults({ [scheme.id]: eligibility });
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'Maternal Health': return '#e74c3c';
      case 'Child Health': return '#3498db';
      case 'Child Development': return '#2ecc71';
      case 'Health Insurance': return '#f39c12';
      default: return '#95a5a6';
    }
  };

  if (loading) {
    return (
      <Container>
        <LoadingMessage>Loading government schemes...</LoadingMessage>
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
        <Title>Government Schemes</Title>
        <SearchBar>
          <SearchIcon>🔍</SearchIcon>
          <SearchInput 
            type="text" 
            placeholder="Search schemes by name, category, or description..." 
            value={searchTerm}
            onChange={handleSearch}
          />
        </SearchBar>
      </Header>

      <Content>
        <SchemesList>
          <SchemesGrid>
            {filteredSchemes.map(scheme => (
              <SchemeCard 
                key={scheme.id}
                onClick={() => handleSelectScheme(scheme)}
                selected={selectedScheme?.id === scheme.id}
                as={motion.div}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <SchemeHeader>
                  <SchemeName>{scheme.name}</SchemeName>
                  <SchemeCategory color={getCategoryColor(scheme.category)}>
                    {scheme.category}
                  </SchemeCategory>
                </SchemeHeader>
                <SchemeDescription>{scheme.description}</SchemeDescription>
                <BenefitsPreview>
                  <BenefitsTitle>Key Benefits:</BenefitsTitle>
                  <BenefitsList>
                    {scheme.benefits.slice(0, 2).map((benefit, index) => (
                      <BenefitItem key={index}>• {benefit}</BenefitItem>
                    ))}
                    {scheme.benefits.length > 2 && (
                      <MoreBenefits>+{scheme.benefits.length - 2} more benefits</MoreBenefits>
                    )}
                  </BenefitsList>
                </BenefitsPreview>
              </SchemeCard>
            ))}
          </SchemesGrid>
        </SchemesList>

        {selectedScheme && (
          <SchemeDetails
            as={motion.div}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            <DetailsHeader>
              <DetailsTitle>{selectedScheme.name}</DetailsTitle>
              <CloseButton onClick={() => setSelectedScheme(null)}>×</CloseButton>
            </DetailsHeader>
            
            <DetailsContent>
              {/* Eligibility Check */}
              <DetailSection>
                <SectionTitle>Eligibility Status</SectionTitle>
                <EligibilityCard eligible={eligibilityResults[selectedScheme.id]?.eligible}>
                  <EligibilityStatus eligible={eligibilityResults[selectedScheme.id]?.eligible}>
                    {eligibilityResults[selectedScheme.id]?.eligible ? '✅ Eligible' : '❌ Not Eligible'}
                  </EligibilityStatus>
                  <EligibilityReasons>
                    {eligibilityResults[selectedScheme.id]?.reasons.map((reason, index) => (
                      <ReasonItem key={index}>{reason}</ReasonItem>
                    ))}
                  </EligibilityReasons>
                </EligibilityCard>
              </DetailSection>

              {/* Benefits */}
              <DetailSection>
                <SectionTitle>Benefits</SectionTitle>
                <BenefitsList>
                  {selectedScheme.benefits.map((benefit, index) => (
                    <BenefitItem key={index}>• {benefit}</BenefitItem>
                  ))}
                </BenefitsList>
              </DetailSection>

              {/* Required Documents */}
              <DetailSection>
                <SectionTitle>Required Documents</SectionTitle>
                <DocumentsList>
                  {selectedScheme.documents.map((doc, index) => (
                    <DocumentItem key={index}>📄 {doc}</DocumentItem>
                  ))}
                </DocumentsList>
              </DetailSection>

              {/* Application Process */}
              <DetailSection>
                <SectionTitle>Application Process</SectionTitle>
                <ProcessList>
                  {selectedScheme.applicationProcess.map((step, index) => (
                    <ProcessStep key={index}>
                      <StepNumber>{index + 1}</StepNumber>
                      <StepText>{step}</StepText>
                    </ProcessStep>
                  ))}
                </ProcessList>
              </DetailSection>

              {eligibilityResults[selectedScheme.id]?.eligible && (
                <ApplyButton>
                  Apply for this Scheme
                </ApplyButton>
              )}
            </DetailsContent>
          </SchemeDetails>
        )}
      </Content>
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
  width: 400px;
  
  &:focus {
    outline: none;
    border-color: #3a7bd5;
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

const SchemesList = styled.div`
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
`;

const SchemesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
`;

const SchemeCard = styled.div`
  background: ${props => props.selected ? '#f0f7ff' : 'white'};
  border: 1px solid ${props => props.selected ? '#3a7bd5' : '#eee'};
  border-radius: 8px;
  padding: 1.5rem;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    border-color: #3a7bd5;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }
`;

const SchemeHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
  gap: 1rem;
`;

const SchemeName = styled.h3`
  margin: 0;
  color: #333;
  font-size: 1.1rem;
  line-height: 1.3;
  flex: 1;
`;

const SchemeCategory = styled.span`
  background-color: ${props => props.color};
  color: white;
  padding: 0.3rem 0.6rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 500;
  white-space: nowrap;
`;

const SchemeDescription = styled.p`
  color: #666;
  font-size: 0.9rem;
  line-height: 1.4;
  margin-bottom: 1rem;
`;

const BenefitsPreview = styled.div``;

const BenefitsTitle = styled.h4`
  margin: 0 0 0.5rem 0;
  color: #333;
  font-size: 0.9rem;
`;

const BenefitsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
`;

const BenefitItem = styled.div`
  font-size: 0.85rem;
  color: #555;
  line-height: 1.3;
`;

const MoreBenefits = styled.div`
  font-size: 0.8rem;
  color: #3a7bd5;
  font-weight: 500;
  margin-top: 0.3rem;
`;

const SchemeDetails = styled.div`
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
  line-height: 1.3;
  flex: 1;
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

const EligibilityCard = styled.div`
  background: ${props => props.eligible ? '#f0f9f0' : '#fff5f5'};
  border: 1px solid ${props => props.eligible ? '#4caf50' : '#f44336'};
  border-radius: 8px;
  padding: 1rem;
`;

const EligibilityStatus = styled.div`
  font-size: 1.1rem;
  font-weight: 600;
  color: ${props => props.eligible ? '#4caf50' : '#f44336'};
  margin-bottom: 0.5rem;
`;

const EligibilityReasons = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
`;

const ReasonItem = styled.div`
  font-size: 0.9rem;
  color: #555;
`;

const DocumentsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const DocumentItem = styled.div`
  font-size: 0.9rem;
  color: #555;
  padding: 0.5rem;
  background: #f8f9fa;
  border-radius: 4px;
`;

const ProcessList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const ProcessStep = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 1rem;
`;

const StepNumber = styled.div`
  background: #3a7bd5;
  color: white;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  font-weight: 600;
  flex-shrink: 0;
`;

const StepText = styled.div`
  font-size: 0.9rem;
  color: #555;
  line-height: 1.4;
  flex: 1;
`;

const ApplyButton = styled.button`
  background: linear-gradient(135deg, #4caf50, #45a049);
  color: white;
  border: none;
  border-radius: 8px;
  padding: 1rem 2rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-top: 1rem;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(76, 175, 80, 0.3);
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

export default Schemes;