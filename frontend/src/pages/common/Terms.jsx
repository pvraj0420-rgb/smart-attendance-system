import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LuFileText,
  LuShieldAlert,
  LuCircleCheck as LuCheckCircle2,
  LuTriangleAlert as LuAlertTriangle,
  LuScale,
  LuLock,
  LuUserCheck,
  LuBan,
  LuClock,
  LuArrowLeft,
  LuMail,
  LuBuilding2,
  LuDatabase,
  LuServer,
  LuGlobe,
  LuEye,
  LuMapPin,
  LuRadio,
  LuShieldCheck,
  LuCircleAlert as LuAlertCircle
} from 'react-icons/lu';
import { AuthContext } from '../../context/AuthContext';
import { fetchLegalPage } from '../../services/legalService';

const ICON_MAP = {
  LuFileText,
  LuShieldAlert,
  LuCheckCircle2,
  LuAlertTriangle,
  LuScale,
  LuLock,
  LuUserCheck,
  LuBan,
  LuClock,
  LuArrowLeft,
  LuMail,
  LuBuilding2,
  LuDatabase,
  LuServer,
  LuGlobe,
  LuEye,
  LuMapPin,
  LuRadio,
  LuShieldCheck,
  LuAlertCircle
};

const Terms = () => {
  const { user, isEmployee } = useContext(AuthContext);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [pageData, setPageData] = useState({
    title: 'Terms and Conditions',
    subtitle:
      'These Terms and Conditions govern authorized access to and use of the Smart HRM Enterprise Smart Attendance System. Please review them carefully.',
    effective_date: 'November 04, 2026',
    sections: []
  });

  useEffect(() => {
    let isMounted = true;
    const loadContent = async () => {
      try {
        setLoading(true);
        const res = await fetchLegalPage('terms');
        if (isMounted && res?.data) {
          const item = res.data;
          setPageData({
            title: item.title || 'Terms and Conditions',
            subtitle:
              item.subtitle ||
              'These Terms and Conditions govern authorized access to and use of the Smart HRM Enterprise Smart Attendance System. Please review them carefully.',
            effective_date: item.effective_date || 'November 04, 2026',
            sections: Array.isArray(item.content) ? item.content : []
          });
        }
      } catch (err) {
        console.warn('⚠️ Could not load live Terms from API, using cached fallback:', err.message);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    loadContent();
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

  const renderIcon = (iconName, fallbackIcon = LuFileText) => {
    const IconComp = ICON_MAP[iconName] || fallbackIcon;
    return <IconComp size={18} />;
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12 animate-pop-in">
      {/* Top Navigation Banner */}
      <div className="flex items-center justify-between">
        <button
          onClick={handleBack}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold text-[#53758A] dark:text-[#A9C4D5] bg-white dark:bg-[#082B40] hover:bg-slate-100 dark:hover:bg-[#0B3047] border border-[#D2E4EE] dark:border-[#24566B] transition shadow-xs"
        >
          <LuArrowLeft size={14} />
          <span>Back</span>
        </button>

        <span className="text-xs font-semibold text-[#53758A] dark:text-[#A9C4D5] flex items-center gap-1.5">
          <LuClock size={13} className="text-[#00B8B0]" />
          Effective Date: <strong>{pageData.effective_date}</strong>
        </span>
      </div>

      {/* Hero Header Card */}
      <div className="app-card p-6 sm:p-8 relative overflow-hidden bg-gradient-to-r from-blue-900/10 via-cyan-900/5 to-transparent">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 shadow-xs">
            <LuScale size={26} />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-[#082B40] dark:text-white tracking-tight">
              {pageData.title}
            </h1>
            <p className="text-xs sm:text-sm text-[#53758A] dark:text-[#A9C4D5] mt-1.5 leading-relaxed">
              {pageData.subtitle}
            </p>
          </div>
        </div>
      </div>

      {/* Content Sections */}
      {loading && pageData.sections.length === 0 ? (
        <div className="app-card p-12 text-center text-slate-500 dark:text-slate-400 space-y-3">
          <div className="w-8 h-8 border-3 border-[#00B8B0] border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs font-semibold">Loading official Terms & Conditions...</p>
        </div>
      ) : (
        <div className="space-y-6 text-[#082B40] dark:text-[#F8FAFC]">
          {pageData.sections.map((section, idx) => (
            <section key={section.id || idx} className="app-card p-6 sm:p-7 space-y-3">
              <div className="flex items-center gap-2.5 text-[#00B8B0]">
                {renderIcon(section.icon, LuFileText)}
                <h2 className="text-base sm:text-lg font-extrabold tracking-tight">
                  {section.heading}
                </h2>
              </div>

              {section.body && (
                <div className="text-xs sm:text-sm text-[#53758A] dark:text-[#A9C4D5] leading-relaxed whitespace-pre-line space-y-2">
                  {section.body}
                </div>
              )}

              {/* Optional Bullet Lists */}
              {Array.isArray(section.listItems) && section.listItems.length > 0 && (
                <ul className="space-y-2 text-xs sm:text-sm text-[#53758A] dark:text-[#A9C4D5] list-disc list-inside leading-relaxed pl-1 pt-1">
                  {section.listItems.map((item, itemIdx) => (
                    <li key={itemIdx}>{item}</li>
                  ))}
                </ul>
              )}

              {/* Optional Callout Badges / Cards */}
              {Array.isArray(section.callouts) && section.callouts.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  {section.callouts.map((callout, cIdx) => (
                    <div
                      key={cIdx}
                      className={`p-4 rounded-xl border space-y-1.5 ${
                        callout.type === 'danger'
                          ? 'bg-rose-50/70 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/40 text-rose-800 dark:text-rose-200/80'
                          : 'bg-amber-50/70 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/40 text-amber-800 dark:text-amber-200/80'
                      }`}
                    >
                      <div
                        className={`flex items-center gap-2 text-xs font-bold ${
                          callout.type === 'danger'
                            ? 'text-rose-700 dark:text-rose-300'
                            : 'text-amber-700 dark:text-amber-300'
                        }`}
                      >
                        {callout.type === 'danger' ? <LuBan size={14} /> : <LuAlertTriangle size={14} />}
                        <span>{callout.title}</span>
                      </div>
                      <p className="text-xs leading-relaxed">{callout.text}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Optional Contact Card */}
              {section.contactInfo && (
                <div className="pt-2 text-xs sm:text-sm space-y-1 text-[#082B40] dark:text-white font-medium">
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
                      <strong>Email:</strong>{' '}
                      <a
                        href={`mailto:${section.contactInfo.email}`}
                        className="text-[#00B8B0] hover:underline"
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
    </div>
  );
};

export default Terms;
