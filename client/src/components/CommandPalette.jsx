import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../services/api';
import { ARTICLE_CATEGORY_LABELS, FACILITY_TYPE_LABELS } from '../utils/formatters';

const QUICK_PAGES = [
  { id: 'page-hospitals', title: 'Hospitals & Clinics Directory', subtitle: 'Search local healthcare facilities', to: '/hospitals', badge: 'Directory', icon: '🏥' },
  { id: 'page-emergency', title: 'Emergency Contacts & 112', subtitle: 'Verified national and local helplines', to: '/emergency', badge: 'Urgent', icon: '☎' },
  { id: 'page-schemes', title: 'Government Health Schemes & Eligibility Finder', subtitle: 'Find matching schemes and document checklists', to: '/schemes', badge: 'Schemes', icon: '📋' },
  { id: 'page-community', title: 'Community Assistance', subtitle: 'Request non-emergency volunteer help', to: '/community-help', badge: 'Support', icon: '🤝' },
  { id: 'page-wellness', title: 'Health & Wellness Guides', subtitle: 'Senior-friendly educational articles', to: '/wellness', badge: 'Guides', icon: '💚' },
  { id: 'page-reminders', title: 'My Personal Reminders', subtitle: 'Manage private appointments and schedules', to: '/reminders', badge: 'Personal', icon: '⏰' },
];

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'hospitals', label: 'Hospitals' },
  { id: 'schemes', label: 'Schemes' },
  { id: 'helplines', label: 'Helplines' },
  { id: 'articles', label: 'Wellness' },
  { id: 'pages', label: 'Pages' },
];

export function openCommandPalette() {
  window.dispatchEvent(new CustomEvent('carecircle:open-search'));
}

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState({
    hospitals: [],
    schemes: [],
    helplines: [],
    articles: [],
  });
  const [activeIndex, setActiveIndex] = useState(0);

  const inputRef = useRef(null);
  const navigate = useNavigate();

  // Global Ctrl+K / Cmd+K & custom event listener
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    const onOpenEvent = () => setOpen(true);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('carecircle:open-search', onOpenEvent);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('carecircle:open-search', onOpenEvent);
    };
  }, []);

  // Focus input when opened
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 20);
    } else {
      setQuery('');
      setActiveCategory('all');
      setActiveIndex(0);
    }
  }, [open]);

  // Debounced live search
  useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setResults({ hospitals: [], schemes: [], helplines: [], articles: [] });
      setLoading(false);
      return;
    }

    setLoading(true);
    const timer = setTimeout(() => {
      apiFetch(`/search?q=${encodeURIComponent(trimmed)}`)
        .then((data) => {
          setResults(
            data.results || { hospitals: [], schemes: [], helplines: [], articles: [] }
          );
          setActiveIndex(0);
        })
        .catch(() => {
          setResults({ hospitals: [], schemes: [], helplines: [], articles: [] });
        })
        .finally(() => setLoading(false));
    }, 180);

    return () => clearTimeout(timer);
  }, [query, open]);

  // Build flat list of navigable items for keyboard Up/Down/Enter
  const flatItems = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    const items = [];

    const include = (cat) => activeCategory === 'all' || activeCategory === cat;

    if (!trimmed) {
      if (include('pages')) {
        QUICK_PAGES.forEach((p) => items.push({ ...p, group: 'Quick Navigation' }));
      }
      return items;
    }

    if (include('hospitals')) {
      results.hospitals.forEach((h) =>
        items.push({
          id: `hosp-${h.id}`,
          group: 'Hospitals & Clinics',
          icon: '🏥',
          title: h.name,
          subtitle: `${FACILITY_TYPE_LABELS[h.facility_type] || h.facility_type} • ${h.locality}, ${h.city}`,
          badge: !h.is_demo && h.verified_at ? 'Verified' : 'Demo',
          badgeTone: !h.is_demo && h.verified_at ? 'verified' : 'demo',
          to: `/hospitals/${h.slug}`,
        })
      );
    }

    if (include('schemes')) {
      results.schemes.forEach((s) =>
        items.push({
          id: `scheme-${s.id}`,
          group: 'Government Health Schemes',
          icon: '📋',
          title: s.name,
          subtitle: s.geographic_scope,
          badge: 'Scheme',
          badgeTone: 'info',
          to: `/schemes/${s.slug}`,
        })
      );
    }

    if (include('helplines')) {
      results.helplines.forEach((hp) =>
        items.push({
          id: `help-${hp.id}`,
          group: 'Emergency & Support Helplines',
          icon: '☎',
          title: `${hp.service_name} (${hp.phone_number})`,
          subtitle: hp.purpose,
          badge: hp.region,
          badgeTone: hp.phone_number === '112' ? 'danger' : 'neutral',
          to: '/emergency',
        })
      );
    }

    if (include('articles')) {
      results.articles.forEach((a) =>
        items.push({
          id: `art-${a.id}`,
          group: 'Health & Wellness Guides',
          icon: '💚',
          title: a.title,
          subtitle: ARTICLE_CATEGORY_LABELS[a.category] || a.category,
          badge: 'Article',
          badgeTone: 'info',
          to: `/wellness/${a.slug}`,
        })
      );
    }

    if (include('pages')) {
      QUICK_PAGES.filter(
        (p) =>
          p.title.toLowerCase().includes(trimmed) ||
          p.subtitle.toLowerCase().includes(trimmed)
      ).forEach((p) => items.push({ ...p, group: 'Pages' }));
    }

    return items;
  }, [query, results, activeCategory]);

  const handleSelect = (item) => {
    setOpen(false);
    navigate(item.to);
  };

  const handleInputKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (flatItems.length ? (prev + 1) % flatItems.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        flatItems.length ? (prev - 1 + flatItems.length) % flatItems.length : 0
      );
    } else if (e.key === 'Enter' && flatItems[activeIndex]) {
      e.preventDefault();
      handleSelect(flatItems[activeIndex]);
    }
  };

  if (!open) return null;

  return (
    <div
      className="modal-backdrop cmd-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Global CareCircle Search"
      onClick={() => setOpen(false)}
    >
      <div className="cmd-palette" onClick={(e) => e.stopPropagation()}>
        <div className="cmd-search-row">
          <span className="cmd-search-icon" aria-hidden="true">🔍</span>
          <input
            ref={inputRef}
            type="text"
            className="cmd-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Search hospitals, schemes, 112/14567 helplines, or wellness guides..."
            aria-label="Search CareCircle"
          />
          {query && (
            <button
              type="button"
              className="neu-chip-btn"
              onClick={() => setQuery('')}
              aria-label="Clear search"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            className="neu-chip-btn"
            onClick={() => setOpen(false)}
            aria-label="Close search"
          >
            Esc
          </button>
        </div>

        <div className="cmd-tabs" role="tablist" aria-label="Filter search results">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat.id}
              className={`neu-chip-btn ${activeCategory === cat.id ? 'active' : ''}`}
              onClick={() => {
                setActiveCategory(cat.id);
                setActiveIndex(0);
              }}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="cmd-results" role="listbox" aria-label="Search results">
          {loading ? (
            <div className="cmd-empty">Searching CareCircle directory...</div>
          ) : flatItems.length === 0 ? (
            <div className="cmd-empty">
              No matches found for <strong>&ldquo;{query}&rdquo;</strong>. Try searching &ldquo;clinic&rdquo;,
              &ldquo;PM-JAY&rdquo;, &ldquo;14567&rdquo;, or &ldquo;hydration&rdquo;.
            </div>
          ) : (
            flatItems.map((item, idx) => {
              const showGroup = idx === 0 || flatItems[idx - 1].group !== item.group;
              return (
                <React.Fragment key={item.id}>
                  {showGroup && <div className="cmd-group-label">{item.group}</div>}
                  <button
                    type="button"
                    role="option"
                    aria-selected={idx === activeIndex}
                    className={`cmd-item ${idx === activeIndex ? 'active' : ''}`}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => handleSelect(item)}
                  >
                    <span className="cmd-item-icon" aria-hidden="true">{item.icon}</span>
                    <span className="cmd-item-body">
                      <span className="cmd-item-title">{item.title}</span>
                      <span className="cmd-item-sub">{item.subtitle}</span>
                    </span>
                    {item.badge && (
                      <span className={`badge badge-${item.badgeTone || 'neutral'}`}>
                        {item.badge}
                      </span>
                    )}
                  </button>
                </React.Fragment>
              );
            })
          )}
        </div>

        <div className="cmd-footer">
          <span>↑↓ Navigate</span>
          <span>↵ Open</span>
          <span>Esc Close</span>
          <span className="cmd-footer-tip">Tip: Press Ctrl+K anytime</span>
        </div>
      </div>
    </div>
  );
}
