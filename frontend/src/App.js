import { useState, useEffect } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { CheckCircle2, Vote, UserPlus, Globe, Shield, AlertCircle } from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Translation object
const translations = {
  en: {
    title: "Nepal's Overseas Voting Portal",
    subtitle: "Vote for Nepal's Future - Falgun 21, 2082",
    registerBtn: "Register to Vote",
    voteBtn: "Vote Now",
    rulesTitle: "Rules & Regulations",
    rule1: "Only registered Nepali citizens living abroad are eligible to vote.",
    rule2: "Each voter receives a unique Voting ID upon registration.",
    rule3: "Voters who choose 'Offline' voting cannot vote online.",
    rule4: "Each voter can cast only one vote.",
    rule5: "Voting is confidential and anonymous.",
    importanceTitle: "Importance of Voting",
    importance1: "Exercise your democratic right and voice.",
    importance2: "Contribute to Nepal's development and future.",
    importance3: "Ensure representation of overseas Nepali citizens.",
    importance4: "Strengthen democratic values and governance.",
    disclaimer: "This is a sample prototype of Nepal's Overseas Voting System designed for demonstration purposes. Data and votes shown here are not real.",
    regFormTitle: "Overseas Voter Registration Form",
    fullName: "Full Name",
    dob: "Date of Birth",
    passport: "Passport Number",
    citizenship: "Citizenship Number",
    country: "Country of Residence",
    email: "Email Address",
    phone: "Phone Number",
    votingOption: "Voting Option",
    online: "Online",
    offline: "Offline",
    submit: "Submit Registration",
    backHome: "Back to Home",
    votingIdCard: "Voting ID Card",
    registeredOn: "Registered On",
    votingId: "Voting ID",
    offlineWarning: "You have chosen offline voting. You cannot vote online.",
    votePageTitle: "Cast Your Vote",
    enterVotingId: "Enter Your Voting ID",
    verifyId: "Verify ID",
    selectParty: "Select a Political Party",
    castVote: "Submit Vote",
    voteSuccess: "Vote Cast Successfully!",
    thankYou: "Thank you for participating in democracy.",
    partyNames: {
      tree: "Nepal Democratic Party",
      sun: "Progressive Alliance",
      pen: "Education Reform Party",
      mountain: "Nepal Unity Coalition",
      dove: "Peace & Development Party"
    }
  },
  ne: {
    title: "नेपालको विदेशी मतदान पोर्टल",
    subtitle: "नेपालको भविष्यको लागि मतदान गर्नुहोस् - फागुन २१, २०८२",
    registerBtn: "मतदानको लागि दर्ता गर्नुहोस्",
    voteBtn: "अहिले मतदान गर्नुहोस्",
    rulesTitle: "नियम र नियमहरू",
    rule1: "विदेशमा बस्ने दर्ता भएका नेपाली नागरिकहरू मात्र मतदान गर्न योग्य छन्।",
    rule2: "प्रत्येक मतदाताले दर्ता गरेपछि एक अद्वितीय मतदान ID प्राप्त गर्नुहुन्छ।",
    rule3: "'अफलाइन' मतदान छनौट गर्ने मतदाताहरूले अनलाइन मतदान गर्न सक्दैनन्।",
    rule4: "प्रत्येक मतदाताले एउटा मात्र मत हाल्न सक्नुहुन्छ।",
    rule5: "मतदान गोप्य र अज्ञात छ।",
    importanceTitle: "मतदानको महत्व",
    importance1: "आफ्नो लोकतान्त्रिक अधिकार र आवाज प्रयोग गर्नुहोस्।",
    importance2: "नेपालको विकास र भविष्यमा योगदान गर्नुहोस्।",
    importance3: "विदेशी नेपाली नागरिकहरूको प्रतिनिधित्व सुनिश्चित गर्नुहोस्।",
    importance4: "लोकतान्त्रिक मूल्य र शासन सुदृढ गर्नुहोस्।",
    disclaimer: "यो नेपालको विदेशी मतदान प्रणालीको एक नमूना प्रोटोटाइप हो जुन प्रदर्शन उद्देश्यको लागि डिजाइन गरिएको हो। यहाँ देखाइएको डेटा र मतहरू वास्तविक छैनन्।",
    regFormTitle: "विदेशी मतदाता दर्ता फारम",
    fullName: "पूरा नाम",
    dob: "जन्म मिति",
    passport: "पासपोर्ट नम्बर",
    citizenship: "नागरिकता नम्बर",
    country: "बसोबासको देश",
    email: "इमेल ठेगाना",
    phone: "फोन नम्बर",
    votingOption: "मतदान विकल्प",
    online: "अनलाइन",
    offline: "अफलाइन",
    submit: "दर्ता पेश गर्नुहोस्",
    backHome: "गृहपृष्ठमा फर्कनुहोस्",
    votingIdCard: "मतदान ID कार्ड",
    registeredOn: "दर्ता मिति",
    votingId: "मतदान ID",
    offlineWarning: "तपाईंले अफलाइन मतदान छनौट गर्नुभएको छ। तपाईं अनलाइन मतदान गर्न सक्नुहुन्न।",
    votePageTitle: "आफ्नो मत हाल्नुहोस्",
    enterVotingId: "आफ्नो मतदान ID प्रविष्ट गर्नुहोस्",
    verifyId: "ID प्रमाणित गर्नुहोस्",
    selectParty: "एक राजनीतिक दल चयन गर्नुहोस्",
    castVote: "मत पेश गर्नुहोस्",
    voteSuccess: "मत सफलतापूर्वक हालियो!",
    thankYou: "लोकतन्त्रमा सहभागी भएकोमा धन्यवाद।",
    partyNames: {
      tree: "नेपाल लोकतान्त्रिक पार्टी",
      sun: "प्रगतिशील गठबन्धन",
      pen: "शिक्षा सुधार पार्टी",
      mountain: "नेपाल एकता गठबन्धन",
      dove: "शान्ति र विकास पार्टी"
    }
  }
};

const Home = () => {
  const navigate = useNavigate();
  const [language, setLanguage] = useState('en');
  const t = translations[language];

  useEffect(() => {
    // Initialize demo data
    axios.post(`${API}/init-demo-data`).catch(err => console.error(err));
  }, []);

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'ne' : 'en');
  };

  return (
    <div className="home-container">
      <div className="nepal-flag-banner" />
      
      <button 
        className="language-toggle"
        onClick={toggleLanguage}
        data-testid="language-toggle-btn"
      >
        <Globe className="w-4 h-4" />
        {language === 'en' ? 'नेपाली' : 'English'}
      </button>

      <div className="hero-section">
        <div className="hero-content">
          <div className="nepal-emblem">🇳🇵</div>
          <h1 className="main-title" data-testid="main-title">{t.title}</h1>
          <p className="subtitle" data-testid="subtitle">{t.subtitle}</p>
          
          <div className="cta-buttons">
            <Button 
              className="cta-btn register-btn"
              onClick={() => navigate('/register', { state: { language } })}
              data-testid="register-btn"
            >
              <UserPlus className="w-5 h-5 mr-2" />
              {t.registerBtn}
            </Button>
            <Button 
              className="cta-btn vote-btn"
              onClick={() => navigate('/vote', { state: { language } })}
              data-testid="vote-btn"
            >
              <Vote className="w-5 h-5 mr-2" />
              {t.voteBtn}
            </Button>
          </div>
        </div>
      </div>

      <div className="info-section">
        <Card className="info-card rules-card">
          <CardHeader>
            <CardTitle className="info-card-title">
              <Shield className="w-6 h-6" />
              {t.rulesTitle}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="info-list">
              <li>{t.rule1}</li>
              <li>{t.rule2}</li>
              <li>{t.rule3}</li>
              <li>{t.rule4}</li>
              <li>{t.rule5}</li>
            </ul>
          </CardContent>
        </Card>

        <Card className="info-card importance-card">
          <CardHeader>
            <CardTitle className="info-card-title">
              <CheckCircle2 className="w-6 h-6" />
              {t.importanceTitle}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="info-list">
              <li>{t.importance1}</li>
              <li>{t.importance2}</li>
              <li>{t.importance3}</li>
              <li>{t.importance4}</li>
            </ul>
          </CardContent>
        </Card>
      </div>

      <div className="disclaimer">
        <AlertCircle className="w-5 h-5" />
        <p>{t.disclaimer}</p>
      </div>
    </div>
  );
};

const RegistrationPage = () => {
  const navigate = useNavigate();
  const location = window.history.state?.usr;
  const [language, setLanguage] = useState(location?.language || 'en');
  const t = translations[language];
  
  const [formData, setFormData] = useState({
    full_name: '',
    date_of_birth: '',
    passport_number: '',
    citizenship_number: '',
    country_of_residence: '',
    email: '',
    phone_number: '',
    voting_option: 'Online'
  });
  const [registeredVoter, setRegisteredVoter] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const response = await axios.post(`${API}/register`, formData);
      setRegisteredVoter(response.data);
      toast.success('Registration successful!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'ne' : 'en');
  };

  if (registeredVoter) {
    return (
      <div className="registration-container">
        <button className="language-toggle" onClick={toggleLanguage} data-testid="language-toggle-btn">
          <Globe className="w-4 h-4" />
          {language === 'en' ? 'नेपाली' : 'English'}
        </button>
        
        <Card className="voter-id-card" data-testid="voter-id-card">
          <CardHeader className="id-card-header">
            <div className="flag-icon">🇳🇵</div>
            <CardTitle className="id-card-title">{t.votingIdCard}</CardTitle>
            <CardDescription>{t.title}</CardDescription>
          </CardHeader>
          <CardContent className="id-card-content">
            <div className="voter-details">
              <div className="detail-row">
                <strong>{t.votingId}:</strong>
                <span className="voting-id" data-testid="voter-id-number">{registeredVoter.voting_id}</span>
              </div>
              <div className="detail-row">
                <strong>{t.fullName}:</strong>
                <span>{registeredVoter.full_name}</span>
              </div>
              <div className="detail-row">
                <strong>{t.dob}:</strong>
                <span>{registeredVoter.date_of_birth}</span>
              </div>
              <div className="detail-row">
                <strong>{t.passport}:</strong>
                <span>{registeredVoter.passport_number}</span>
              </div>
              <div className="detail-row">
                <strong>{t.citizenship}:</strong>
                <span>{registeredVoter.citizenship_number}</span>
              </div>
              <div className="detail-row">
                <strong>{t.country}:</strong>
                <span>{registeredVoter.country_of_residence}</span>
              </div>
              <div className="detail-row">
                <strong>{t.registeredOn}:</strong>
                <span>{new Date(registeredVoter.registered_at).toLocaleDateString()}</span>
              </div>
              <div className="detail-row">
                <strong>{t.votingOption}:</strong>
                <span>{registeredVoter.voting_option}</span>
              </div>
            </div>
            
            {registeredVoter.voting_option === 'Offline' && (
              <div className="offline-warning" data-testid="offline-warning">
                <AlertCircle className="w-5 h-5" />
                {t.offlineWarning}
              </div>
            )}
            
            <div className="card-actions">
              <Button onClick={() => navigate('/')} data-testid="back-home-btn">
                {t.backHome}
              </Button>
              {registeredVoter.voting_option === 'Online' && (
                <Button 
                  className="vote-now-btn"
                  onClick={() => navigate('/vote', { state: { language, votingId: registeredVoter.voting_id } })}
                  data-testid="vote-now-btn"
                >
                  {t.voteBtn}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="registration-container">
      <button className="language-toggle" onClick={toggleLanguage} data-testid="language-toggle-btn">
        <Globe className="w-4 h-4" />
        {language === 'en' ? 'नेपाली' : 'English'}
      </button>
      
      <Card className="registration-form-card">
        <CardHeader>
          <div className="flag-icon">🇳🇵</div>
          <CardTitle className="form-title" data-testid="registration-form-title">{t.regFormTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="registration-form">
            <div className="form-grid">
              <div className="form-field">
                <Label htmlFor="full_name">{t.fullName}</Label>
                <Input
                  id="full_name"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  required
                  data-testid="full-name-input"
                />
              </div>
              
              <div className="form-field">
                <Label htmlFor="date_of_birth">{t.dob}</Label>
                <Input
                  id="date_of_birth"
                  name="date_of_birth"
                  type="date"
                  value={formData.date_of_birth}
                  onChange={handleChange}
                  required
                  data-testid="dob-input"
                />
              </div>
              
              <div className="form-field">
                <Label htmlFor="passport_number">{t.passport}</Label>
                <Input
                  id="passport_number"
                  name="passport_number"
                  value={formData.passport_number}
                  onChange={handleChange}
                  required
                  data-testid="passport-input"
                />
              </div>
              
              <div className="form-field">
                <Label htmlFor="citizenship_number">{t.citizenship}</Label>
                <Input
                  id="citizenship_number"
                  name="citizenship_number"
                  value={formData.citizenship_number}
                  onChange={handleChange}
                  required
                  data-testid="citizenship-input"
                />
              </div>
              
              <div className="form-field">
                <Label htmlFor="country_of_residence">{t.country}</Label>
                <Input
                  id="country_of_residence"
                  name="country_of_residence"
                  value={formData.country_of_residence}
                  onChange={handleChange}
                  required
                  data-testid="country-input"
                />
              </div>
              
              <div className="form-field">
                <Label htmlFor="email">{t.email}</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  data-testid="email-input"
                />
              </div>
              
              <div className="form-field">
                <Label htmlFor="phone_number">{t.phone}</Label>
                <Input
                  id="phone_number"
                  name="phone_number"
                  type="tel"
                  value={formData.phone_number}
                  onChange={handleChange}
                  required
                  data-testid="phone-input"
                />
              </div>
              
              <div className="form-field voting-option-field">
                <Label>{t.votingOption}</Label>
                <RadioGroup
                  value={formData.voting_option}
                  onValueChange={(value) => setFormData({ ...formData, voting_option: value })}
                  className="radio-group"
                >
                  <div className="radio-item">
                    <RadioGroupItem value="Online" id="online" data-testid="online-radio" />
                    <Label htmlFor="online">{t.online}</Label>
                  </div>
                  <div className="radio-item">
                    <RadioGroupItem value="Offline" id="offline" data-testid="offline-radio" />
                    <Label htmlFor="offline">{t.offline}</Label>
                  </div>
                </RadioGroup>
              </div>
            </div>
            
            <div className="form-actions">
              <Button type="button" variant="outline" onClick={() => navigate('/')} data-testid="back-btn">
                {t.backHome}
              </Button>
              <Button type="submit" disabled={loading} data-testid="submit-registration-btn">
                {loading ? 'Processing...' : t.submit}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

const VotingPage = () => {
  const navigate = useNavigate();
  const location = window.history.state?.usr;
  const [language, setLanguage] = useState(location?.language || 'en');
  const t = translations[language];
  
  const [votingId, setVotingId] = useState(location?.votingId || '');
  const [voter, setVoter] = useState(null);
  const [selectedParty, setSelectedParty] = useState('');
  const [loading, setLoading] = useState(false);
  const [voteSubmitted, setVoteSubmitted] = useState(false);

  const parties = [
    { id: 'tree', name: t.partyNames.tree, symbol: '🌳' },
    { id: 'sun', name: t.partyNames.sun, symbol: '☀️' },
    { id: 'pen', name: t.partyNames.pen, symbol: '🖊️' },
    { id: 'mountain', name: t.partyNames.mountain, symbol: '⛰️' },
    { id: 'dove', name: t.partyNames.dove, symbol: '🕊️' }
  ];

  const verifyVotingId = async () => {
    if (!votingId.trim()) {
      toast.error('Please enter your Voting ID');
      return;
    }
    
    setLoading(true);
    try {
      const response = await axios.post(`${API}/check-voter`, { voting_id: votingId });
      setVoter(response.data.voter);
      toast.success('Voting ID verified!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Invalid Voting ID');
    } finally {
      setLoading(false);
    }
  };

  const submitVote = async () => {
    if (!selectedParty) {
      toast.error('Please select a party');
      return;
    }
    
    setLoading(true);
    try {
      await axios.post(`${API}/vote`, {
        voting_id: votingId,
        party_voted: selectedParty
      });
      setVoteSubmitted(true);
      toast.success('Vote cast successfully!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to cast vote');
    } finally {
      setLoading(false);
    }
  };

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'ne' : 'en');
  };

  if (voteSubmitted) {
    return (
      <div className="voting-container">
        <button className="language-toggle" onClick={toggleLanguage} data-testid="language-toggle-btn">
          <Globe className="w-4 h-4" />
          {language === 'en' ? 'नेपाली' : 'English'}
        </button>
        
        <Card className="success-card" data-testid="vote-success-card">
          <CardContent className="success-content">
            <CheckCircle2 className="success-icon" />
            <h2 className="success-title">{t.voteSuccess}</h2>
            <p className="success-message">{t.thankYou}</p>
            <Button onClick={() => navigate('/')} data-testid="back-home-success-btn">
              {t.backHome}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="voting-container">
      <button className="language-toggle" onClick={toggleLanguage} data-testid="language-toggle-btn">
        <Globe className="w-4 h-4" />
        {language === 'en' ? 'नेपाली' : 'English'}
      </button>
      
      <Card className="voting-form-card">
        <CardHeader>
          <div className="flag-icon">🇳🇵</div>
          <CardTitle className="form-title" data-testid="vote-page-title">{t.votePageTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          {!voter ? (
            <div className="verify-section">
              <Label htmlFor="voting_id">{t.enterVotingId}</Label>
              <div className="verify-input-group">
                <Input
                  id="voting_id"
                  value={votingId}
                  onChange={(e) => setVotingId(e.target.value)}
                  placeholder="NP-XXXXXXXX"
                  data-testid="voting-id-input"
                />
                <Button onClick={verifyVotingId} disabled={loading} data-testid="verify-id-btn">
                  {loading ? 'Verifying...' : t.verifyId}
                </Button>
              </div>
              <Button variant="outline" onClick={() => navigate('/')} className="mt-4" data-testid="back-home-verify-btn">
                {t.backHome}
              </Button>
            </div>
          ) : (
            <div className="voting-section">
              <div className="voter-info" data-testid="voter-info">
                <p><strong>{t.fullName}:</strong> {voter.full_name}</p>
                <p><strong>{t.votingId}:</strong> {voter.voting_id}</p>
              </div>
              
              <div className="party-selection">
                <Label className="selection-label">{t.selectParty}</Label>
                <div className="parties-grid">
                  {parties.map(party => (
                    <div
                      key={party.id}
                      className={`party-card ${selectedParty === party.id ? 'selected' : ''}`}
                      onClick={() => setSelectedParty(party.id)}
                      data-testid={`party-${party.id}`}
                    >
                      <div className="party-symbol">{party.symbol}</div>
                      <div className="party-name">{party.name}</div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="vote-actions">
                <Button variant="outline" onClick={() => setVoter(null)} data-testid="change-id-btn">
                  {t.backHome}
                </Button>
                <Button onClick={submitVote} disabled={loading || !selectedParty} data-testid="submit-vote-btn">
                  {loading ? 'Submitting...' : t.castVote}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<RegistrationPage />} />
          <Route path="/vote" element={<VotingPage />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;