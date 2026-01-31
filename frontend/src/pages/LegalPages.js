import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import PageLayout from '../components/PageLayout';
import { Button } from '../components/ui/button';
import { Checkbox } from '../components/ui/checkbox';
import { ScrollArea } from '../components/ui/scroll-area';
import { Badge } from '../components/ui/badge';
import { 
  Shield, FileText, Scale, ChevronLeft, Calendar, AlertTriangle, 
  CheckCircle2, ExternalLink, Download, Mail 
} from 'lucide-react';

const API_BASE = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';

// SEBI Disclaimer Page
export function SEBIDisclaimerPage() {
  const navigate = useNavigate();
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/api/legal/sebi-disclaimer`)
      .then(r => r.json())
      .then(data => {
        setContent(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <PageLayout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin h-8 w-8 border-2 rounded-full" style={{ borderColor: '#5E5CE6', borderTopColor: 'transparent' }} />
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-3">
            <div 
              className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: 'rgba(255,149,0,0.15)' }}
            >
              <AlertTriangle className="h-6 w-6 text-orange-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold" style={{ color: '#FFFFFF' }}>SEBI Disclaimer</h1>
              <p className="text-sm" style={{ color: '#8E8E93' }}>Important regulatory information</p>
            </div>
          </div>
        </div>

        {/* Important Notice */}
        <div 
          className="p-4 rounded-xl mb-6 border-l-4"
          style={{ backgroundColor: 'rgba(255,69,58,0.1)', borderColor: '#FF453A' }}
        >
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="h-5 w-5 text-red-400" />
            <span className="font-bold text-red-400">IMPORTANT NOTICE</span>
          </div>
          <p className="text-sm" style={{ color: '#FFFFFF' }}>
            This platform is for informational and educational purposes only. 
            We are NOT SEBI registered investment advisors or research analysts.
          </p>
        </div>

        {/* Content */}
        <div 
          className="p-6 rounded-2xl"
          style={{ backgroundColor: '#1C1C1E', border: '1px solid rgba(255,255,255,0.1)' }}
        >
          <ScrollArea className="h-[500px] pr-4">
            {content?.content ? (
              <div className="prose prose-invert max-w-none" style={{ color: '#FFFFFF' }}>
                {content.content.split('\n\n').map((paragraph, i) => {
                  if (paragraph.startsWith('###')) {
                    return (
                      <h3 key={i} className="text-lg font-bold mt-6 mb-3" style={{ color: '#FFFFFF' }}>
                        {paragraph.replace('### ', '')}
                      </h3>
                    );
                  }
                  if (paragraph.startsWith('**')) {
                    return (
                      <h4 key={i} className="font-semibold mt-4 mb-2" style={{ color: '#FFFFFF' }}>
                        {paragraph.replace(/\*\*/g, '')}
                      </h4>
                    );
                  }
                  if (paragraph.startsWith('-')) {
                    const items = paragraph.split('\n').filter(l => l.startsWith('-'));
                    return (
                      <ul key={i} className="list-disc pl-5 space-y-1 my-3">
                        {items.map((item, j) => (
                          <li key={j} className="text-sm" style={{ color: '#E5E5E5' }}>
                            {item.replace('- ', '')}
                          </li>
                        ))}
                      </ul>
                    );
                  }
                  return (
                    <p key={i} className="text-sm my-3 leading-relaxed" style={{ color: '#E5E5E5' }}>
                      {paragraph}
                    </p>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-4" style={{ color: '#FFFFFF' }}>
                <h3 className="text-lg font-bold">Investment Risks Disclosure</h3>
                <p className="text-sm" style={{ color: '#E5E5E5' }}>
                  Trading and investing in securities market involves substantial risk of loss. Past performance is not indicative of future results. The value of investments can go up as well as down.
                </p>
                
                <h3 className="text-lg font-bold mt-6">No Investment Advice</h3>
                <p className="text-sm" style={{ color: '#E5E5E5' }}>
                  The information provided on this platform does not constitute investment advice, financial advice, trading advice, or any other sort of advice. Money Saarthi does not recommend that any financial instrument should be bought, sold, or held by you.
                </p>
                
                <h3 className="text-lg font-bold mt-6">Regulatory Status</h3>
                <p className="text-sm" style={{ color: '#E5E5E5' }}>
                  Money Saarthi is NOT registered with SEBI as an Investment Advisor (IA) or Research Analyst (RA). We do not provide personalized investment recommendations. All information is for educational and informational purposes only.
                </p>
                
                <h3 className="text-lg font-bold mt-6">Risk Warning</h3>
                <ul className="list-disc pl-5 space-y-2">
                  <li className="text-sm" style={{ color: '#E5E5E5' }}>
                    Derivatives including futures and options carry a high degree of risk
                  </li>
                  <li className="text-sm" style={{ color: '#E5E5E5' }}>
                    You may lose more than your initial investment
                  </li>
                  <li className="text-sm" style={{ color: '#E5E5E5' }}>
                    Only invest money you can afford to lose
                  </li>
                  <li className="text-sm" style={{ color: '#E5E5E5' }}>
                    Consult a SEBI registered investment advisor before making investment decisions
                  </li>
                </ul>
                
                <h3 className="text-lg font-bold mt-6">Data Disclaimer</h3>
                <p className="text-sm" style={{ color: '#E5E5E5' }}>
                  Market data displayed on this platform may be delayed and is provided for informational purposes only. We make no guarantees about the accuracy, completeness, or timeliness of the data.
                </p>
              </div>
            )}
          </ScrollArea>
        </div>

        {/* Footer */}
        <div className="mt-6 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm" style={{ color: '#8E8E93' }}>
            <Calendar className="h-4 w-4" />
            Last updated: {content?.last_updated ? new Date(content.last_updated).toLocaleDateString() : 'January 2025'}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" /> Download PDF
            </Button>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}

// Privacy Policy Page
export function PrivacyPolicyPage() {
  const navigate = useNavigate();
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/api/legal/privacy-policy`)
      .then(r => r.json())
      .then(data => {
        setContent(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <PageLayout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin h-8 w-8 border-2 rounded-full" style={{ borderColor: '#5E5CE6', borderTopColor: 'transparent' }} />
        </div>
      </PageLayout>
    );
  }

  const sections = [
    {
      title: 'Information We Collect',
      icon: <FileText className="h-5 w-5" />,
      items: [
        'Account information (name, email, phone number)',
        'Financial data for analysis features (portfolio holdings, watchlists)',
        'Usage data and analytics',
        'Device and browser information',
        'Cookies and similar technologies'
      ]
    },
    {
      title: 'How We Use Your Information',
      icon: <Shield className="h-5 w-5" />,
      items: [
        'To provide and improve our services',
        'To personalize your experience',
        'To send important notifications and updates',
        'To analyze usage patterns and improve features',
        'To ensure platform security'
      ]
    },
    {
      title: 'Data Protection',
      icon: <Shield className="h-5 w-5" />,
      items: [
        'Industry-standard encryption (TLS 1.3)',
        'Secure data centers with 24/7 monitoring',
        'Regular security audits and penetration testing',
        'Two-factor authentication support',
        'Data anonymization for analytics'
      ]
    },
    {
      title: 'Your Rights',
      icon: <Scale className="h-5 w-5" />,
      items: [
        'Access your personal data',
        'Request data correction or deletion',
        'Export your data in standard formats',
        'Opt-out of marketing communications',
        'Withdraw consent at any time'
      ]
    }
  ];

  return (
    <PageLayout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-3">
            <div 
              className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: 'rgba(94,92,230,0.15)' }}
            >
              <Shield className="h-6 w-6" style={{ color: '#5E5CE6' }} />
            </div>
            <div>
              <h1 className="text-2xl font-bold" style={{ color: '#FFFFFF' }}>Privacy Policy</h1>
              <p className="text-sm" style={{ color: '#8E8E93' }}>How we protect and handle your data</p>
            </div>
          </div>
        </div>

        {/* Quick Summary */}
        <div 
          className="p-4 rounded-xl mb-6"
          style={{ backgroundColor: 'rgba(48,209,88,0.1)', border: '1px solid rgba(48,209,88,0.3)' }}
        >
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle2 className="h-5 w-5 text-green-400" />
            <span className="font-semibold text-green-400">Privacy First Approach</span>
          </div>
          <p className="text-sm" style={{ color: '#E5E5E5' }}>
            We value your privacy. Your data is encrypted, never sold to third parties, and you have full control over your information.
          </p>
        </div>

        {/* Main Content */}
        <div className="grid gap-4">
          {sections.map((section, i) => (
            <div 
              key={i}
              className="p-6 rounded-2xl"
              style={{ backgroundColor: '#1C1C1E', border: '1px solid rgba(255,255,255,0.1)' }}
            >
              <div className="flex items-center gap-3 mb-4">
                <div 
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: '#2C2C2E', color: '#5E5CE6' }}
                >
                  {section.icon}
                </div>
                <h3 className="font-bold" style={{ color: '#FFFFFF' }}>{section.title}</h3>
              </div>
              <ul className="space-y-2 pl-4">
                {section.items.map((item, j) => (
                  <li key={j} className="text-sm flex items-start gap-2" style={{ color: '#E5E5E5' }}>
                    <span className="text-[#5E5CE6] mt-1">•</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Data Retention */}
        <div 
          className="p-6 rounded-2xl mt-4"
          style={{ backgroundColor: '#1C1C1E', border: '1px solid rgba(255,255,255,0.1)' }}
        >
          <h3 className="font-bold mb-4" style={{ color: '#FFFFFF' }}>Data Retention</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-4 rounded-lg" style={{ backgroundColor: '#2C2C2E' }}>
              <div className="text-2xl font-bold" style={{ color: '#5E5CE6' }}>30 Days</div>
              <div className="text-xs" style={{ color: '#8E8E93' }}>Session Logs</div>
            </div>
            <div className="text-center p-4 rounded-lg" style={{ backgroundColor: '#2C2C2E' }}>
              <div className="text-2xl font-bold" style={{ color: '#5E5CE6' }}>1 Year</div>
              <div className="text-xs" style={{ color: '#8E8E93' }}>Analytics Data</div>
            </div>
            <div className="text-center p-4 rounded-lg" style={{ backgroundColor: '#2C2C2E' }}>
              <div className="text-2xl font-bold" style={{ color: '#5E5CE6' }}>Until Deletion</div>
              <div className="text-xs" style={{ color: '#8E8E93' }}>Account Data</div>
            </div>
          </div>
        </div>

        {/* Contact */}
        <div 
          className="p-6 rounded-2xl mt-4"
          style={{ backgroundColor: '#1C1C1E', border: '1px solid rgba(255,255,255,0.1)' }}
        >
          <h3 className="font-bold mb-2" style={{ color: '#FFFFFF' }}>Contact Us About Privacy</h3>
          <p className="text-sm mb-4" style={{ color: '#8E8E93' }}>
            For privacy-related inquiries, data requests, or concerns:
          </p>
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4" style={{ color: '#5E5CE6' }} />
            <a href="mailto:privacy@moneysaarthi.com" className="text-sm" style={{ color: '#5E5CE6' }}>
              privacy@moneysaarthi.com
            </a>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm" style={{ color: '#8E8E93' }}>
            <Calendar className="h-4 w-4" />
            Last updated: January 2025
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" /> Download PDF
            </Button>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}

// Terms of Service Page
export function TermsOfServicePage() {
  const navigate = useNavigate();
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [accepted, setAccepted] = useState(false);
  const userId = localStorage.getItem('userId') || 'default';

  useEffect(() => {
    fetch(`${API_BASE}/api/legal/terms-of-service`)
      .then(r => r.json())
      .then(data => {
        setContent(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
    
    // Check acceptance status
    fetch(`${API_BASE}/api/legal/acceptance-status/${userId}`)
      .then(r => r.json())
      .then(data => {
        setAccepted(data?.terms_of_service?.accepted || false);
      })
      .catch(() => {});
  }, [userId]);

  const handleAccept = async () => {
    try {
      await fetch(`${API_BASE}/api/legal/accept`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId, document_type: 'terms_of_service' })
      });
      setAccepted(true);
    } catch (e) {
      console.error('Error accepting terms:', e);
    }
  };

  if (loading) {
    return (
      <PageLayout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin h-8 w-8 border-2 rounded-full" style={{ borderColor: '#5E5CE6', borderTopColor: 'transparent' }} />
        </div>
      </PageLayout>
    );
  }

  const sections = [
    {
      title: '1. Acceptance of Terms',
      content: 'By accessing or using Money Saarthi, you agree to be bound by these Terms of Service and all applicable laws and regulations. If you do not agree with any of these terms, you are prohibited from using this platform.'
    },
    {
      title: '2. Description of Service',
      content: 'Money Saarthi provides financial market data, analysis tools, and educational content. The service includes real-time and delayed market data, charting tools, portfolio tracking, and various analytical features.'
    },
    {
      title: '3. User Accounts',
      content: 'You are responsible for maintaining the confidentiality of your account credentials. You agree to accept responsibility for all activities that occur under your account. You must notify us immediately of any unauthorized use.'
    },
    {
      title: '4. Acceptable Use',
      items: [
        'Use the service only for lawful purposes',
        'Not attempt to gain unauthorized access to any systems',
        'Not use automated systems to access the service',
        'Not redistribute or resell data without permission',
        'Not engage in any activity that disrupts the service'
      ]
    },
    {
      title: '5. Intellectual Property',
      content: 'All content, features, and functionality on Money Saarthi are owned by us or our licensors and are protected by intellectual property laws. You may not copy, modify, or distribute any content without permission.'
    },
    {
      title: '6. Disclaimer of Warranties',
      content: 'THE SERVICE IS PROVIDED "AS IS" WITHOUT WARRANTIES OF ANY KIND. WE DO NOT GUARANTEE THAT THE SERVICE WILL BE ERROR-FREE, SECURE, OR UNINTERRUPTED. MARKET DATA MAY BE DELAYED OR INACCURATE.'
    },
    {
      title: '7. Limitation of Liability',
      content: 'IN NO EVENT SHALL MONEY SAARTHI BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING LOSS OF PROFITS, DATA, OR TRADING LOSSES.'
    },
    {
      title: '8. Termination',
      content: 'We may terminate or suspend your account immediately, without prior notice, for any reason including breach of these Terms. Upon termination, your right to use the service ceases immediately.'
    },
    {
      title: '9. Governing Law',
      content: 'These Terms shall be governed by and construed in accordance with the laws of India. Any disputes shall be subject to the exclusive jurisdiction of courts in Mumbai, India.'
    }
  ];

  return (
    <PageLayout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-3">
            <div 
              className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: 'rgba(94,92,230,0.15)' }}
            >
              <Scale className="h-6 w-6" style={{ color: '#5E5CE6' }} />
            </div>
            <div>
              <h1 className="text-2xl font-bold" style={{ color: '#FFFFFF' }}>Terms of Service</h1>
              <p className="text-sm" style={{ color: '#8E8E93' }}>Please read these terms carefully</p>
            </div>
          </div>
        </div>

        {/* Acceptance Status */}
        {accepted && (
          <div 
            className="p-4 rounded-xl mb-6 flex items-center gap-3"
            style={{ backgroundColor: 'rgba(48,209,88,0.1)', border: '1px solid rgba(48,209,88,0.3)' }}
          >
            <CheckCircle2 className="h-5 w-5 text-green-400" />
            <span className="text-sm text-green-400">You have accepted these terms</span>
          </div>
        )}

        {/* Main Content */}
        <div 
          className="p-6 rounded-2xl"
          style={{ backgroundColor: '#1C1C1E', border: '1px solid rgba(255,255,255,0.1)' }}
        >
          <ScrollArea className="h-[500px] pr-4">
            <div className="space-y-6">
              {sections.map((section, i) => (
                <div key={i}>
                  <h3 className="font-bold mb-3" style={{ color: '#FFFFFF' }}>{section.title}</h3>
                  {section.content && (
                    <p className="text-sm leading-relaxed" style={{ color: '#E5E5E5' }}>{section.content}</p>
                  )}
                  {section.items && (
                    <ul className="list-disc pl-5 space-y-2 mt-2">
                      {section.items.map((item, j) => (
                        <li key={j} className="text-sm" style={{ color: '#E5E5E5' }}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>

        {/* Accept Terms */}
        {!accepted && (
          <div 
            className="p-6 rounded-2xl mt-4"
            style={{ backgroundColor: '#1C1C1E', border: '1px solid rgba(255,255,255,0.1)' }}
          >
            <div className="flex items-start gap-3 mb-4">
              <Checkbox id="accept" onCheckedChange={(checked) => checked && handleAccept()} />
              <label htmlFor="accept" className="text-sm cursor-pointer" style={{ color: '#FFFFFF' }}>
                I have read and agree to the Terms of Service, Privacy Policy, and SEBI Disclaimer
              </label>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-6 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm" style={{ color: '#8E8E93' }}>
            <Calendar className="h-4 w-4" />
            Effective Date: January 1, 2025
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" /> Download PDF
            </Button>
          </div>
        </div>

        {/* Related Links */}
        <div 
          className="p-6 rounded-2xl mt-4"
          style={{ backgroundColor: '#1C1C1E', border: '1px solid rgba(255,255,255,0.1)' }}
        >
          <h3 className="font-bold mb-3" style={{ color: '#FFFFFF' }}>Related Documents</h3>
          <div className="flex gap-4">
            <Link 
              to="/legal/privacy-policy"
              className="flex items-center gap-2 text-sm px-4 py-2 rounded-lg hover:opacity-80 transition-opacity"
              style={{ backgroundColor: '#2C2C2E', color: '#5E5CE6' }}
            >
              <Shield className="h-4 w-4" />
              Privacy Policy
            </Link>
            <Link 
              to="/legal/sebi-disclaimer"
              className="flex items-center gap-2 text-sm px-4 py-2 rounded-lg hover:opacity-80 transition-opacity"
              style={{ backgroundColor: '#2C2C2E', color: '#FF9500' }}
            >
              <AlertTriangle className="h-4 w-4" />
              SEBI Disclaimer
            </Link>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
