import React from 'react';

const Footer = () => {
  return (
    <footer className="mt-8 py-4 px-4 lg:px-6 border-t border-slate-200/80 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-3">
      <div>© {new Date().getFullYear()} Smart HRM. All rights reserved.</div>
      <div className="flex items-center gap-4">
        <a href="#privacy" className="hover:text-blue-600 dark:hover:text-blue-400 transition">
          Privacy
        </a>
        <a href="#terms" className="hover:text-blue-600 dark:hover:text-blue-400 transition">
          Terms
        </a>
        <a href="#support" className="hover:text-blue-600 dark:hover:text-blue-400 transition">
          Support
        </a>
        <span className="text-slate-300 dark:text-slate-700">•</span>
        <span className="font-semibold text-slate-400 dark:text-slate-500">Version 1.0.0</span>
      </div>
    </footer>
  );
};

export default Footer;
