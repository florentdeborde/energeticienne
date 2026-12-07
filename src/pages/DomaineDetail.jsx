import { useParams, Link, useLocation } from 'react-router-dom';
import { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronLeft, ChevronRight, ChevronDown } from 'lucide-react';
import Section from '../components/common/sections/Section/Section';
import './DomaineDetail.css';

const DomaineDetail = ({ t }) => {
  const { slug } = useParams();
  const pageData = t(`pages.domaineDetail.${slug}`, { returnObjects: true });
  const navTitle = t('pages.domaineNavTitle');
  const navItems = t('pages.domaineNav', { returnObjects: true });
  const ctaTitle = t('pages.domaineCtaTitle');
  const ctaText = t('pages.domaineCtaText');
  const ctaBtn = t('pages.domaineCtaBtn');

  const { state } = useLocation();
  const isValid = pageData && typeof pageData !== 'string';

  const sections = isValid ? (pageData.sections || []) : [];
  const introSection = sections[0] && !sections[0].title ? sections[0] : null;
  const contentSections = introSection ? sections.slice(1) : sections;
  const pages = isValid ? [
    { type: 'cover', title: pageData.title, subtitle: pageData.subtitle, intro: introSection },
    ...contentSections.map(s => ({ type: 'section', ...s })),
    ...(pageData.testimonial ? [{ type: 'testimonial', ...pageData.testimonial }] : []),
    { type: 'cta' },
  ] : [];

  const totalPages = pages.length;

  const [currentPage, setCurrentPage] = useState(0);
  const [animDir, setAnimDir] = useState('forward');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const touchStartX = useRef(null);
  const spreadRef = useRef(null);
  const scrollAnchorRef = useRef(null);
  const dropdownRef = useRef(null);

  const scrollOffset = () => window.innerWidth <= 768 ? 100 : 140;

  const scrollToSpread = () => {
    if (!scrollAnchorRef.current) return;
    const y = scrollAnchorRef.current.getBoundingClientRect().top + window.scrollY - scrollOffset();
    window.scrollTo({ top: y, behavior: 'smooth' });
  };

  const goTo = useCallback((dir) => {
    const next = currentPage + dir;
    if (next < 0 || next >= totalPages) return;
    setAnimDir(dir > 0 ? 'forward' : 'back');
    setCurrentPage(next);
    scrollToSpread();
  }, [currentPage, totalPages]);

  const jumpTo = useCallback((index) => {
    if (index === currentPage) return;
    setAnimDir(index > currentPage ? 'forward' : 'back');
    setCurrentPage(index);
    scrollToSpread();
  }, [currentPage]);

  useEffect(() => {
    setCurrentPage(0);
    setAnimDir('forward');
    setDropdownOpen(false);
  }, [slug]);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Scroll to book when arriving from home via a card link
  useEffect(() => {
    if (!state?.scrollToBook) return;
    const timer = setTimeout(() => {
      if (!scrollAnchorRef.current) return;
      const y = scrollAnchorRef.current.getBoundingClientRect().top + window.scrollY - scrollOffset();
      window.scrollTo({ top: y, behavior: 'smooth' });
    }, 150);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'ArrowRight') goTo(1);
      if (e.key === 'ArrowLeft') goTo(-1);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [goTo]);

  if (!isValid) {
    return (
      <div className="content">
        <p style={{ padding: '4rem 2rem' }}>Page non trouvée.</p>
      </div>
    );
  }

  const progress = ((currentPage + 1) / totalPages) * 100;
  const page = pages[currentPage];

  const handleTouchStart = (e) => { touchStartX.current = e.touches[0].clientX; };
  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 60) goTo(diff > 0 ? 1 : -1);
    touchStartX.current = null;
  };

  const chapterLabel = (p, i) => {
    if (p.type === 'cover') return pageData.title;
    if (p.type === 'cta') return ctaBtn;
    if (p.type === 'testimonial') return p.title || 'Témoignage';
    return p.title;
  };

  return (
    <div onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>

      <Section className="domaine-section-wrapper">
        {/* Titre cliquable = nom du domaine + chevron ouvre le dropdown */}
        <div className="domaine-heading-bar" ref={dropdownRef}>
          <button
            className="domaine-heading-trigger"
            onClick={() => setDropdownOpen(o => !o)}
            aria-expanded={dropdownOpen}
          >
            <h1 className="domaine-heading-title">{pageData.title}</h1>
            <ChevronDown
              size={22}
              strokeWidth={2}
              className={`domaine-heading-chevron${dropdownOpen ? ' open' : ''}`}
            />
          </button>
          {dropdownOpen && (
            <div className="domaine-dropdown">
              {Array.isArray(navItems) && navItems.map(item => (
                <Link
                  key={item.slug}
                  to={`/domaines-de-soins/${item.slug}`}
                  className={`domaine-dropdown-item${item.slug === slug ? ' active' : ''}`}
                  onClick={() => setDropdownOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Ancre de scroll */}
        <div ref={scrollAnchorRef} className="domaine-scroll-anchor" />

        {/* Double page : gauche fixe + droite animée */}
        <div className="domaine-spread" ref={spreadRef}>

          {/* Panneau gauche : sous-titre + sommaire */}
          <div className="domaine-left">
            {pageData.subtitle && (
              <>
                <p className="domaine-left-subtitle">{pageData.subtitle}</p>
                <div className="domaine-left-divider" />
              </>
            )}
            <nav className="domaine-chapters" aria-label="Sommaire">
              {pages.map((p, i) => (
                <button
                  key={i}
                  className={`domaine-chapter${i === currentPage ? ' active' : ''}`}
                  onClick={() => jumpTo(i)}
                >
                  {chapterLabel(p, i)}
                </button>
              ))}
            </nav>
          </div>

          {/* Séparation style reliure */}
          <div className="domaine-spine" aria-hidden="true" />

          {/* Panneau droit : contenu animé */}
          <div className="domaine-right">
            <div className="domaine-page" key={currentPage} data-dir={animDir}>

              {page.type === 'cover' && (
                <div className="domaine-page-cover">
                  <h3 className="domaine-section-heading">{pageData.title}</h3>
                  {page.intro?.paragraphs?.map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
              )}

              {page.type === 'section' && (
                <div className="domaine-page-section">
                  <h3 className="domaine-section-heading">{page.title}</h3>
                  <div className="domaine-section-body">
                    {(page.paragraphs || []).map((para, i) => <p key={i}>{para}</p>)}
                  </div>
                </div>
              )}

              {page.type === 'testimonial' && (
                <div className="domaine-page-testimonial">
                  {page.title && <h3 className="domaine-section-heading">{page.title}</h3>}
                  <blockquote className="domaine-testimonial">
                    <p>{page.quote}</p>
                  </blockquote>
                  {page.note && <p className="domaine-testimonial-note">{page.note}</p>}
                </div>
              )}

              {page.type === 'cta' && (
                <div className="domaine-page-cta">
                  <h3 className="domaine-cta-heading">{ctaTitle}</h3>
                  <p className="domaine-cta-text">{ctaText}</p>
                  <Link to="/#votre-seance" className="domaine-cta-btn">{ctaBtn}</Link>
                </div>
              )}

            </div>

            {/* Flèches + jauge dans le panneau droit */}
            <div className="domaine-book-footer">
              <div className="domaine-footer-nav">
                <button
                  className={`domaine-arrow${currentPage === 0 ? ' invisible' : ''}`}
                  onClick={(e) => { e.currentTarget.blur(); goTo(-1); }}
                  aria-label="Page précédente"
                >
                  <ChevronLeft size={20} strokeWidth={1.75} />
                </button>
                <div className="domaine-progress-track">
                  <div className="domaine-progress-fill" style={{ width: `${progress}%` }} />
                </div>
                <button
                  className={`domaine-arrow${currentPage === totalPages - 1 ? ' invisible' : ''}`}
                  onClick={(e) => { e.currentTarget.blur(); goTo(1); }}
                  aria-label="Page suivante"
                >
                  <ChevronRight size={20} strokeWidth={1.75} />
                </button>
              </div>
              <span className="domaine-book-counter">{currentPage + 1} / {totalPages}</span>
            </div>
          </div>

        </div>
      </Section>
    </div>
  );
};

export default DomaineDetail;
