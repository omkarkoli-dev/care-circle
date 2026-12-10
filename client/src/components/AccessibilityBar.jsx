import React, { useEffect, useState } from 'react';

export default function AccessibilityBar() {
  const [font, setFont] = useState(() => localStorage.getItem('cc_font') || 'normal');
  const [contrast, setContrast] = useState(() => localStorage.getItem('cc_contrast') || 'soft');
  const [motion, setMotion] = useState(() => localStorage.getItem('cc_motion') || 'full');

  useEffect(() => {
    document.documentElement.setAttribute('data-font', font);
    localStorage.setItem('cc_font', font);
  }, [font]);

  useEffect(() => {
    document.documentElement.setAttribute('data-contrast', contrast);
    localStorage.setItem('cc_contrast', contrast);
  }, [contrast]);

  useEffect(() => {
    document.documentElement.setAttribute('data-motion', motion);
    localStorage.setItem('cc_motion', motion);
  }, [motion]);

  return (
    <div className="a11y-bar" role="region" aria-label="Display and accessibility controls">
      <div className="container a11y-inner">
        <span className="muted" style={{ fontWeight: 600 }}>
          CareCircle Neighbourhood Support • Soft-UI Senior Accessible Mode
        </span>
        <div className="a11y-controls">
          <span className="muted" style={{ fontSize: '0.8rem' }}>Text size:</span>
          <button
            type="button"
            className={`neu-chip-btn ${font === 'normal' ? 'active' : ''}`}
            onClick={() => setFont('normal')}
            aria-pressed={font === 'normal'}
          >
            A
          </button>
          <button
            type="button"
            className={`neu-chip-btn ${font === 'large' ? 'active' : ''}`}
            onClick={() => setFont('large')}
            aria-pressed={font === 'large'}
          >
            A+
          </button>
          <button
            type="button"
            className={`neu-chip-btn ${font === 'xlarge' ? 'active' : ''}`}
            onClick={() => setFont('xlarge')}
            aria-pressed={font === 'xlarge'}
          >
            A++
          </button>
          <button
            type="button"
            className={`neu-chip-btn ${contrast === 'high' ? 'active' : ''}`}
            onClick={() => setContrast((c) => (c === 'high' ? 'soft' : 'high'))}
            aria-pressed={contrast === 'high'}
          >
            {contrast === 'high' ? 'High Contrast: On' : 'High Contrast'}
          </button>
          <button
            type="button"
            className={`neu-chip-btn ${motion === 'reduced' ? 'active' : ''}`}
            onClick={() => setMotion((m) => (m === 'reduced' ? 'full' : 'reduced'))}
            aria-pressed={motion === 'reduced'}
          >
            {motion === 'reduced' ? 'Motion: Reduced' : 'Reduce Motion'}
          </button>
        </div>
      </div>
    </div>
  );
}
