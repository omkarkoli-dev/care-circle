import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

const STEPS = [
  {
    id: 'age',
    question: 'Who is this health scheme search for?',
    helper: 'Age helps identify senior-specific initiatives like Ayushman Vay Vandana (70+) or geriatric OPD programmes.',
    options: [
      { value: 'under60', label: 'Adult or Family (Under 60)', desc: 'Looking for family or general household coverage' },
      { value: '60to69', label: 'Senior Citizen (60–69 years)', desc: 'Older adult seeking public or state health support' },
      { value: '70plus', label: 'Senior Citizen (70+ years)', desc: 'Eligible to check dedicated 70+ senior initiatives' },
    ],
  },
  {
    id: 'state',
    question: 'Which state or region do you live in?',
    helper: 'Some schemes are national, while others like MJPJAY are specific to Maharashtra.',
    options: [
      { value: 'maharashtra', label: 'Maharashtra', desc: 'Includes state-specific and Pan-India schemes' },
      { value: 'other', label: 'Other Indian State / Union Territory', desc: 'Focuses on Pan-India national health programmes' },
    ],
  },
  {
    id: 'need',
    question: 'What kind of healthcare support are you exploring?',
    helper: 'Choose the closest option — you can still view all schemes anytime.',
    options: [
      { value: 'hospitalisation', label: 'Cashless Hospitalisation & Surgery', desc: 'Inpatient care at empanelled public or private hospitals' },
      { value: 'geriatric', label: 'Outpatient Geriatric Clinic & Checkups', desc: 'Regular senior OPD care at government hospitals' },
      { value: 'all', label: 'Not Sure — Show All Relevant Options', desc: 'Compare both hospitalisation and public OPD support' },
    ],
  },
];

function evaluateSchemes(schemes, answers) {
  return schemes
    .map((scheme) => {
      const slug = scheme.slug || '';
      const scope = (scheme.geographic_scope || '').toLowerCase();
      const reasons = [];
      let score = 0;

      const isMaharashtraScheme = scope.includes('maharashtra') && !scope.includes('pan-india');
      if (isMaharashtraScheme && answers.state !== 'maharashtra') {
        return null; // State-specific scheme doesn't apply outside Maharashtra
      }

      if (slug.includes('vay-vandana')) {
        if (answers.age === '70plus') {
          score += 5;
          reasons.push('Dedicated 70+ senior citizen initiative');
        } else {
          return null;
        }
      }

      if (slug.includes('mjpjay') && answers.state === 'maharashtra') {
        score += 4;
        reasons.push('Maharashtra state health assurance');
      }

      if (slug.includes('pm-jay')) {
        score += 3;
        reasons.push('Pan-India cashless hospitalisation cover');
      }

      if (slug.includes('nphce')) {
        if (answers.age === '60to69' || answers.age === '70plus') {
          score += answers.need === 'geriatric' ? 5 : 3;
          reasons.push('Senior geriatric OPD & rehabilitation support');
        } else if (answers.need === 'geriatric') {
          score += 2;
          reasons.push('Public hospital elderly care programme');
        }
      }

      if (answers.need === 'hospitalisation' && (slug.includes('pm-jay') || slug.includes('mjpjay') || slug.includes('vay-vandana'))) {
        score += 2;
        if (!reasons.some((r) => r.includes('hospitalisation'))) {
          reasons.push('Covers empanelled hospitalisation');
        }
      }

      if (reasons.length === 0) {
        reasons.push('General public health programme');
        score += 1;
      }

      return { scheme, score, reasons };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score);
}

export default function SchemeEligibilityFinder({ schemes = [] }) {
  const [open, setOpen] = useState(true);
  const [stepIdx, setStepIdx] = useState(0);
  const [answers, setAnswers] = useState({
    age: '',
    state: '',
    need: '',
  });
  const [showResults, setShowResults] = useState(false);

  const currentStep = STEPS[stepIdx];
  const progressPct = showResults
    ? 100
    : Math.round(((stepIdx + (answers[currentStep.id] ? 1 : 0)) / STEPS.length) * 100);

  const matches = useMemo(
    () => (showResults ? evaluateSchemes(schemes, answers) : []),
    [showResults, schemes, answers]
  );

  const handleSelectOption = (value) => {
    const updated = { ...answers, [currentStep.id]: value };
    setAnswers(updated);
    if (stepIdx < STEPS.length - 1) {
      setStepIdx(stepIdx + 1);
    } else {
      setShowResults(true);
    }
  };

  const resetWizard = () => {
    setAnswers({ age: '', state: '', need: '' });
    setStepIdx(0);
    setShowResults(false);
  };

  return (
    <section className="card section scheme-finder-card" aria-labelledby="finder-heading">
      <div className="finder-header">
        <div>
          <span className="badge badge-info">New in v2.0 • Interactive Helper</span>
          <h2 id="finder-heading" style={{ marginTop: '0.45rem', marginBottom: '0.2rem' }}>
            Scheme Eligibility Finder
          </h2>
          <p className="muted" style={{ margin: 0 }}>
            Answer 3 quick questions to narrow down government health schemes to explore.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
        >
          {open ? 'Hide Finder' : 'Open Finder'}
        </button>
      </div>

      {open && (
        <div className="finder-body">
          <div className="finder-progress-track" aria-label={`Progress: ${progressPct}%`}>
            <div className="finder-progress-fill" style={{ width: `${progressPct}%` }} />
          </div>

          {!showResults ? (
            <div>
              <div className="finder-step-meta">
                <span>Step {stepIdx + 1} of {STEPS.length}</span>
                {stepIdx > 0 && (
                  <button
                    type="button"
                    className="neu-chip-btn"
                    onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
                  >
                    ← Back
                  </button>
                )}
              </div>

              <h3 className="finder-question">{currentStep.question}</h3>
              <p className="muted" style={{ marginTop: 0 }}>{currentStep.helper}</p>

              <div className="finder-options">
                {currentStep.options.map((opt) => {
                  const selected = answers[currentStep.id] === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      className={`finder-option-btn ${selected ? 'selected' : ''}`}
                      onClick={() => handleSelectOption(opt.value)}
                    >
                      <span className="finder-option-title">{opt.label}</span>
                      <span className="finder-option-desc">{opt.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div>
              <div className="finder-results-head">
                <div>
                  <h3 style={{ margin: 0 }}>
                    {matches.length} Suggested Scheme{matches.length === 1 ? '' : 's'} to Explore
                  </h3>
                  <p className="muted" style={{ margin: '0.2rem 0 0' }}>
                    Guidance only — always confirm official eligibility on the government portal.
                  </p>
                </div>
                <button type="button" className="btn btn-outline btn-sm" onClick={resetWizard}>
                  Start Over
                </button>
              </div>

              <div className="finder-matches">
                {matches.map(({ scheme, reasons }) => (
                  <div key={scheme.id} className="card-inset finder-match-row">
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.35rem' }}>
                        <span className="badge badge-info">{scheme.geographic_scope}</span>
                        {reasons.map((r) => (
                          <span key={r} className="badge badge-verified">✓ {r}</span>
                        ))}
                      </div>
                      <h4 style={{ margin: '0 0 0.25rem', fontSize: '1.08rem' }}>{scheme.name}</h4>
                      <p className="muted" style={{ margin: 0 }}>{scheme.summary}</p>
                    </div>
                    <div className="btn-group" style={{ flexShrink: 0 }}>
                      <Link to={`/schemes/${scheme.slug}`} className="btn btn-primary btn-sm">
                        Details &amp; Checklist →
                      </Link>
                      <a
                        href={scheme.official_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-outline btn-sm"
                      >
                        Portal ↗
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
