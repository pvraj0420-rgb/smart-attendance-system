import React, { useState, useEffect, useRef, useCallback } from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SidebarProvider } from './context/SidebarContext';
import AppRoutes from './routes/AppRoutes';
import { LuChevronUp, LuChevronDown } from 'react-icons/lu';

/**
 * Global Floating Up/Down Scroll Arrows
 * Automatically monitors page scroll positions across ALL website pages.
 * Displays smooth-scroll arrows on the right side using blue-to-green gradient circular design.
 */
const GlobalScrollArrows = () => {
  const [showUp, setShowUp] = useState(false);
  const [showDown, setShowDown] = useState(false);
  const location = useLocation();
  const activeContainerRef = useRef(null);

  // Helper to determine the primary scrollable element for the current page
  const getPrimaryScrollContainer = useCallback(() => {
    const doc = document.documentElement;
    const body = document.body;
    const windowScrollHeight = Math.max(doc.scrollHeight, body.scrollHeight);
    const windowClientHeight = window.innerHeight || doc.clientHeight;

    // Check if the window/document itself is scrollable
    if (windowScrollHeight > windowClientHeight + 40) {
      return window;
    }

    // Check main layout container
    const mainEl = document.querySelector('main');
    if (mainEl && mainEl.scrollHeight > mainEl.clientHeight + 40) {
      const overflow = window.getComputedStyle(mainEl).overflowY;
      if (overflow === 'auto' || overflow === 'scroll') {
        return mainEl;
      }
    }

    // Check any active scrollable container
    const scrollContainers = document.querySelectorAll('.overflow-y-auto, [data-scroll-container]');
    for (const el of scrollContainers) {
      if (el.scrollHeight > el.clientHeight + 60 && el.clientHeight > 300) {
        return el;
      }
    }

    return window;
  }, []);

  const updateScrollState = useCallback(() => {
    const container = getPrimaryScrollContainer();
    activeContainerRef.current = container;

    let scrollTop = 0;
    let scrollHeight = 0;
    let clientHeight = 0;

    if (container === window) {
      scrollTop =
        window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
      scrollHeight = Math.max(
        document.documentElement.scrollHeight,
        document.body.scrollHeight
      );
      clientHeight = window.innerHeight || document.documentElement.clientHeight;
    } else if (container) {
      scrollTop = container.scrollTop;
      scrollHeight = container.scrollHeight;
      clientHeight = container.clientHeight;
    }

    const hasOverflow = scrollHeight > clientHeight + 40;

    if (!hasOverflow) {
      setShowUp(false);
      setShowDown(false);
      return;
    }

    // Show Up Arrow when scrolled down past 60px
    setShowUp(scrollTop > 60);

    // Show Down Arrow when more than 60px above the bottom
    setShowDown(scrollTop + clientHeight < scrollHeight - 60);
  }, [getPrimaryScrollContainer]);

  useEffect(() => {
    // Initial check
    updateScrollState();

    const container = getPrimaryScrollContainer();
    const target = container === window ? window : container;

    const handleScroll = () => {
      updateScrollState();
    };

    target.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    // Re-evaluate when dynamic DOM content loads (e.g. async attendance logs, staff tables)
    const observer = new MutationObserver(() => {
      updateScrollState();
    });
    observer.observe(document.body, { childList: true, subtree: true, attributes: false });

    // Re-check after a brief timeout to let route transition animations settle
    const timeout = setTimeout(() => {
      updateScrollState();
    }, 250);

    return () => {
      target.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      observer.disconnect();
      clearTimeout(timeout);
    };
  }, [location.pathname, getPrimaryScrollContainer, updateScrollState]);

  const scrollToTop = () => {
    const container = activeContainerRef.current || getPrimaryScrollContainer();
    if (container === window) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (container) {
      container.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const scrollToBottom = () => {
    const container = activeContainerRef.current || getPrimaryScrollContainer();
    if (container === window) {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight,
        document.body.scrollHeight
      );
      window.scrollTo({ top: maxScroll, behavior: 'smooth' });
    } else if (container) {
      container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
    }
  };

  if (!showUp && !showDown) return null;

  // Responsive safe-zone placement: avoids overlapping floating AI bot and mobile bottom nav
  const isAuthOrLegal = [
    '/login',
    '/register',
    '/privacy',
    '/terms',
    '/support',
    '/terms-privacy',
  ].includes(location.pathname);
  const bottomClass = isAuthOrLegal
    ? 'bottom-8 right-5 sm:right-7'
    : 'bottom-36 lg:bottom-28 right-5 sm:right-7';

  return (
    <div
      className={`fixed ${bottomClass} z-40 flex flex-col items-center gap-2 select-none transition-all duration-300 pointer-events-none`}
      role="region"
      aria-label="Page navigation scroll arrows"
    >
      {/* Up Arrow */}
      {showUp && (
        <button
          type="button"
          onClick={scrollToTop}
          className="pointer-events-auto w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-gradient-to-tr from-[#00B8B0] to-[#19D8E5] text-white shadow-lg shadow-[#00B8B0]/30 hover:shadow-xl hover:shadow-[#00B8B0]/50 hover:scale-110 active:scale-95 transition-all duration-200 flex items-center justify-center border border-white/25 focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/50 animate-pop-in cursor-pointer"
          title="Scroll to top"
          aria-label="Scroll to top"
        >
          <LuChevronUp size={20} className="stroke-[2.5]" />
        </button>
      )}

      {/* Down Arrow */}
      {showDown && (
        <button
          type="button"
          onClick={scrollToBottom}
          className="pointer-events-auto w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-gradient-to-tr from-[#00B8B0] to-[#19D8E5] text-white shadow-lg shadow-[#00B8B0]/30 hover:shadow-xl hover:shadow-[#00B8B0]/50 hover:scale-110 active:scale-95 transition-all duration-200 flex items-center justify-center border border-white/25 focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/50 animate-pop-in cursor-pointer"
          title="Scroll to bottom"
          aria-label="Scroll to bottom"
        >
          <LuChevronDown size={20} className="stroke-[2.5]" />
        </button>
      )}
    </div>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SidebarProvider>
          <AppRoutes />
          <GlobalScrollArrows />
        </SidebarProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
