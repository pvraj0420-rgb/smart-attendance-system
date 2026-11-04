import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Footer = () => {
  const location = useLocation();

  // Contextual route resolution: keeps user in their respective portal layout if inside /admin or /employee
  const getPath = (page) => {
    if (location.pathname.startsWith('/admin')) {
      return `/admin/${page}`;
    }
    if (location.pathname.startsWith('/employee')) {
      return `/employee/${page}`;
    }
    return `/${page}`;
  };

  return (
    <footer className="mt-8 py-4 px-4 lg:px-6 border-t border-slate-200/80 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-3">
      <div>© {new Date().getFullYear()} Smart HRM. All rights reserved.</div>
      <div className="flex items-center gap-4">
        <Link
          to={getPath('privacy')}
          className="hover:text-blue-600 dark:hover:text-blue-400 transition"
        >
          Privacy Policy
        </Link>
        <Link
          to={getPath('terms')}
          className="hover:text-blue-600 dark:hover:text-blue-400 transition"
        >
          Terms and Conditions
        </Link>
        <Link
          to={getPath('support')}
          className="hover:text-blue-600 dark:hover:text-blue-400 transition"
        >
          Support
        </Link>
      </div>
    </footer>
  );
};

export default Footer;
