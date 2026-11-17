import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  LuScale,
  LuShieldCheck,
  LuFileText,
  LuLock,
  LuClock,
  LuArrowLeft,
  LuCircleCheck as LuCheckCircle2,
  LuTriangleAlert as LuAlertTriangle,
  LuBan,
  LuBuilding2,
  LuMail,
  LuPhone,
  LuMapPin,
  LuRadio,
  LuQrCode,
  LuKeyRound,
  LuDatabase,
  LuServer,
  LuGlobe,
  LuExternalLink,
  LuShield,
  LuUserCheck,
  LuEye,
  LuCircleAlert as LuAlertCircle
} from 'react-icons/lu';
import { AuthContext } from '../../context/AuthContext';
import { CorporateShieldLogo } from '../Auth/CorporateBrandPanel';
import { fetchLegalPage } from '../../services/legalService';

const ICON_MAP = {
  LuScale,
  LuShieldCheck,
  LuFileText,
  LuLock,
  LuClock,
  LuArrowLeft,
  LuCheckCircle2,
  LuAlertTriangle,
  LuBan,
  LuBuilding2,
  LuMail,
  LuPhone,
  LuMapPin,
  LuRadio,
  LuQrCode,
  LuKeyRound,
  LuDatabase,
  LuServer,
  LuGlobe,
  LuExternalLink,
  LuShield,
  LuUserCheck,
  LuEye,
  LuAlertCircle
};

const TermsPrivacyPolicy = ({ initialTab = 'terms' }) => {
  const { user, isEmployee } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const getInitialTab = () => {
    if (location.pathname.includes('privacy')) return 'privacy';
    if (location.pathname.includes('terms')) return 'terms';
    return initialTab;
  };

  const [activeTab, setActiveTab] = useState(getInitialTab);
  const [loading, setLoading] = useState(true);
  const [legalData, setLegalData] = useState({
    terms: {
      title: 'Smart Attendance Terms of Service',
      subtitle:
        'Official conditions, attendance recording protocols, punch integrity regulations, and usage standards for Smart HRM Enterprise.',
      effective_date: 'November 04, 2026',
      sections: []
    },
    privacy: {
      title: 'Smart Attendance Privacy Policy',
      subtitle:
        'Transparent disclosure regarding personal data, biometric identifiers, punctual geofence coordinates, security safeguards, and employee rights.',
      effective_date: 'November 04, 2026',
      sections: []
    }
  });

  useEffect(() => {
    let isMounted = true;
    const loadBoth = async () => {
      try {
        setLoading(true);
        const [termsRes, privacyRes] = await Promise.allSettled([
          fetchLegalPage('terms'),
          fetchLegalPage('privacy')
        ]);

        if (isMounted) {
          setLegalData((prev) => ({
            terms: {
              title:
                termsRes.status === 'fulfilled' && termsRes.value?.data?.title
                  ? termsRes.value.data.title
                  : prev.terms.title,
              subtitle:
                termsRes.status === 'fulfilled' && termsRes.value?.data?.subtitle
                  ? termsRes.value.data.subtitle
                  : prev.terms.subtitle,
              effective_date:
                termsRes.status === 'fulfilled' && termsRes.value?.data?.effective_date
                  ? termsRes.value.data.effective_date
                  : prev.terms.effective_date,
              sections:
                termsRes.status === 'fulfilled' &&
                Array.isArray(termsRes.value?.data?.content)
                  ? termsRes.value.data.content
                  : []
            },
            privacy: {
              title:
                privacyRes.status === 'fulfilled' && privacyRes.value?.data?.title
                  ? privacyRes.value.data.title
                  : prev.privacy.title,
              subtitle:
                privacyRes.status === 'fulfilled' && privacyRes.value?.data?.subtitle
                  ? privacyRes.value.data.subtitle
                  : prev.privacy.subtitle,
              effective_date:
                privacyRes.status === 'fulfilled' && privacyRes.value?.data?.effective_date
                  ? privacyRes.value.data.effective_date
                  : prev.privacy.effective_date,
              sections:
                privacyRes.status === 'fulfilled' &&
                Array.isArray(privacyRes.value?.data?.content)
                  ? privacyRes.value.data.content
                  : []
            }
          }));
        }
      } catch (err) {
        console.warn('⚠️ Error loading legal data:', err.message);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    loadBoth();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else if (user) {
      navigate(isEmployee ? '/employee/dashboard' : '/admin/dashboard');
    } else {
      navigate('/login');
    }
  };

  const currentDoc = activeTab === 'terms' ? legalData.terms : legalData.privacy;

  const renderIcon = (iconName, fallbackIcon = LuFileText) => {
    const IconComp = ICON_MAP[iconName] || fallbackIcon;
    return <IconComp size={18} />;
  };

  return (
    <div className="corporate-legal-root min-h-screen bg-[#061B2C] text-[#F8FAFC] py-6 sm:py-10 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-5xl mx-auto space-y-6 animate-pop-in">
        {/* Top Navigation & Branding Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-[#24566B]/50">
          <div className="flex items-center gap-3">
            <button
              onClick={handleBack}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold text-[#A9C4D5] bg-[#082B40] hover:bg-[#0B3047] hover:text-white border border-[#24566B] transition shadow-xs cursor-pointer focus:outline-none"
              title="Go Back"
            >
              <LuArrowLeft size={14} />
              <span>Back</span>
            </button>
            <div className="flex items-center gap-2">
              <CorporateShieldLogo size="sm" />
              <span className="text-xs font-extrabold tracking-wide text-white uppercase hidden sm:inline">
                Smart Attendance Suite
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs text-[#A9C4D5]">
            <span className="flex items-center gap-1.5 font-semibold">
              <LuClock size={13} className="text-[#00B8B0]" />
              Effective: <strong className="text-white">{currentDoc.effective_date}</strong>
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#00B8B0]/20 text-[#19D8E5] border border-[#00B8B0]/30">
              v2.4 Enterprise Cloud
            </span>
          </div>
        </div>

        {/* Hero Header Card */}
        <div className="app-card bg-[#082B40] border border-[#24566B] rounded-2xl p-6 sm:p-8 relative overflow-hidden shadow-xl">
          <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-[#00B8B0]/15 via-[#19D8E5]/5 to-transparent rounded-full blur-2xl pointer-events-none" />

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative z-10">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#00B8B0] to-[#19D8E5] text-[#061B2C] flex items-center justify-center shrink-0 shadow-lg font-black">
                {activeTab === 'terms' ? <LuScale size={24} /> : <LuShieldCheck size={24} />}
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  {currentDoc.title}
                </h1>
                <p className="text-xs sm:text-sm text-[#A9C4D5] mt-1.5 leading-relaxed max-w-2xl font-medium">
                  {currentDoc.subtitle}
                </p>
              </div>
            </div>

            {/* Tab Toggle Switcher */}
            <div className="flex items-center p-1 bg-[#061B2C] rounded-xl border border-[#24566B] shrink-0 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setActiveTab('terms')}
                className={`flex-1 sm:flex-none py-2 px-4 rounded-lg text-xs font-bold transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer ${
                  activeTab === 'terms'
                    ? 'bg-gradient-to-r from-[#00B8B0] to-[#19D8E5] text-[#061B2C] shadow-md'
                    : 'text-[#A9C4D5] hover:text-white'
                }`}
              >
                <LuScale size={14} />
                <span>Terms of Service</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('privacy')}
                className={`flex-1 sm:flex-none py-2 px-4 rounded-lg text-xs font-bold transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer ${
                  activeTab === 'privacy'
                    ? 'bg-gradient-to-r from-[#00B8B0] to-[#19D8E5] text-[#061B2C] shadow-md'
                    : 'text-[#A9C4D5] hover:text-white'
                }`}
              >
                <LuShieldCheck size={14} />
                <span>Privacy Policy</span>
              </button>
            </div>
          </div>
        </div>

        {/* Content Sections */}
        {loading && currentDoc.sections.length === 0 ? (
          <div className="bg-[#082B40] border border-[#24566B] rounded-2xl p-12 text-center text-[#A9C4D5] space-y-3">
            <div className="w-8 h-8 border-3 border-[#00B8B0] border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-xs font-semibold">Loading live corporate policies...</p>
          </div>
        ) : (
          <div className="space-y-6 text-[#F8FAFC]">
            {currentDoc.sections.map((section, idx) => (
              <section
                key={section.id || idx}
                className="app-card bg-[#082B40] border border-[#24566B] rounded-2xl p-6 sm:p-7 space-y-3 shadow-md"
              >
                <div className="flex items-center gap-2.5 text-[#19D8E5]">
                  {renderIcon(section.icon, activeTab === 'terms' ? LuScale : LuShieldCheck)}
                  <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-white">
                    {section.heading}
                  </h2>
                </div>

                {section.body && (
                  <p className="text-xs sm:text-sm text-[#A9C4D5] leading-relaxed whitespace-pre-line">
                    {section.body}
                  </p>
                )}

                {/* Optional Grid Cards */}
                {Array.isArray(section.gridCards) && section.gridCards.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    {section.gridCards.map((card, cIdx) => (
                      <div
                        key={cIdx}
                        className="p-4 rounded-xl bg-[#061B2C]/70 border border-[#24566B] space-y-1.5"
                      >
                        <div className="flex items-center gap-2 text-xs font-bold text-white">
                          {renderIcon(card.icon, LuUserCheck)}
                          <span>{card.title}</span>
                        </div>
                        <p className="text-xs text-[#A9C4D5] leading-relaxed">
                          {card.description}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Optional Bullet Lists */}
                {Array.isArray(section.listItems) && section.listItems.length > 0 && (
                  <ul className="space-y-1.5 text-xs sm:text-sm text-[#A9C4D5] list-disc list-inside leading-relaxed pl-1 pt-1">
                    {section.listItems.map((item, itemIdx) => (
                      <li key={itemIdx}>{item}</li>
                    ))}
                  </ul>
                )}

                {/* Optional Callouts */}
                {Array.isArray(section.callouts) && section.callouts.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    {section.callouts.map((callout, cIdx) => (
                      <div
                        key={cIdx}
                        className={`p-4 rounded-xl border space-y-1.5 ${
                          callout.type === 'danger'
                            ? 'bg-rose-950/30 border-rose-900/50 text-rose-200'
                            : 'bg-amber-950/30 border-amber-900/50 text-amber-200'
                        }`}
                      >
                        <div
                          className={`flex items-center gap-2 text-xs font-bold ${
                            callout.type === 'danger' ? 'text-rose-400' : 'text-amber-400'
                          }`}
                        >
                          {callout.type === 'danger' ? (
                            <LuBan size={14} />
                          ) : (
                            <LuAlertTriangle size={14} />
                          )}
                          <span>{callout.title}</span>
                        </div>
                        <p className="text-xs leading-relaxed text-[#A9C4D5]">{callout.text}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Optional Contact Card */}
                {section.contactInfo && (
                  <div className="p-4 rounded-xl bg-[#0B3047] border border-[#24566B] text-xs sm:text-sm text-[#F8FAFC] space-y-1 font-medium pt-2">
                    {section.contactInfo.department && (
                      <div>
                        <strong>Department:</strong> {section.contactInfo.department}
                      </div>
                    )}
                    {section.contactInfo.company && (
                      <div>
                        <strong>Company:</strong> {section.contactInfo.company}
                      </div>
                    )}
                    {section.contactInfo.email && (
                      <div>
                        <strong>Direct Email:</strong>{' '}
                        <a
                          href={`mailto:${section.contactInfo.email}`}
                          className="text-[#19D8E5] hover:underline"
                        >
                          {section.contactInfo.email}
                        </a>
                      </div>
                    )}
                    {section.contactInfo.phone && (
                      <div>
                        <strong>Corporate Phone:</strong> {section.contactInfo.phone}
                      </div>
                    )}
                    {section.contactInfo.address && (
                      <div>
                        <strong>Address:</strong> {section.contactInfo.address}
                      </div>
                    )}
                  </div>
                )}
              </section>
            ))}
          </div>
        )}

        {/* Footer Navigation Link */}
        <div className="pt-6 border-t border-[#24566B]/50 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#A9C4D5]">
          <div>© {new Date().getFullYear()} Smart HRM Enterprise. All rights reserved.</div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setActiveTab('terms')}
              className={`hover:underline cursor-pointer ${
                activeTab === 'terms' ? 'text-[#19D8E5] font-bold' : ''
              }`}
            >
              Terms of Service
            </button>
            <span>•</span>
            <button
              onClick={() => setActiveTab('privacy')}
              className={`hover:underline cursor-pointer ${
                activeTab === 'privacy' ? 'text-[#19D8E5] font-bold' : ''
              }`}
            >
              Privacy Policy
            </button>
            <span>•</span>
            <Link to="/support" className="hover:underline text-[#00B8B0]">
              Support Center
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TermsPrivacyPolicy;
