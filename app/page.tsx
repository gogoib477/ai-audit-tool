'use client';

import { useState } from 'react';
import styles from './page.module.css';

/* ─── Types ─────────────────────────────────────────────── */
interface AuditSection {
  id: string;
  title: string;
  icon: React.ReactNode;
  color: string;
  items: string[];
}

interface AuditResult {
  url: string;
  sections: AuditSection[];
}

/* ─── API response shape ─────────────────────────────────── */
interface ApiResponse {
  seo: string[];
  ux: string[];
  conversion: string[];
}

/* ─── Section metadata (icons / colours stay client-side) ── */
const SECTION_META = [
  {
    id: 'seo',
    title: 'SEO Analysis',
    color: '#6c63ff',
    emoji: '🔍',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
        fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
    ),
  },
  {
    id: 'ux',
    title: 'UX Improvements',
    color: '#06b6d4',
    emoji: '✨',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
        fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    id: 'conversion',
    title: 'Conversion Suggestions',
    color: '#f59e0b',
    emoji: '🚀',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
        fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
        <polyline points="17 6 23 6 23 12" />
      </svg>
    ),
  },
] as const;

type SectionMeta = typeof SECTION_META[number];
interface AuditSection extends Omit<SectionMeta, 'id'> {
  id: string;
  items: string[];
}

/* Map flat API response → AuditResult */
function buildResult(url: string, data: ApiResponse): AuditResult {
  const itemsMap: Record<string, string[]> = {
    seo: data.seo,
    ux: data.ux,
    conversion: data.conversion,
  };
  return {
    url,
    sections: SECTION_META.map((meta) => ({
      ...meta,
      items: itemsMap[meta.id] ?? [],
    })),
  };
}

/* ─── Skeleton Card ──────────────────────────────────────── */
function SkeletonCard() {
  return (
    <div className={styles.skeletonCard}>
      <div className={styles.skeletonHeader}>
        <div className={`${styles.skeletonLine} ${styles.skeletonIcon}`} />
        <div className={`${styles.skeletonLine} ${styles.skeletonTitle}`} />
      </div>
      {[90, 75, 85, 60, 80].map((w, i) => (
        <div key={i} className={styles.skeletonLine} style={{ width: `${w}%`, animationDelay: `${i * 0.1}s` }} />
      ))}
    </div>
  );
}

/* ─── Result Card ────────────────────────────────────────── */
function ResultCard({ section, index }: { section: AuditSection; index: number }) {
  return (
    <div
      className={styles.resultSection}
      style={{ animationDelay: `${index * 0.12}s`, '--card-color': section.color } as React.CSSProperties}
    >
      <div className={styles.resultSectionHeader}>
        <span className={styles.resultSectionIcon} style={{ color: section.color, background: `${section.color}18` }}>
          {section.icon}
        </span>
        <h2 className={styles.resultSectionTitle}>
          <span style={{ marginRight: '6px' }}>{section.emoji}</span>
          {section.title}
        </h2>
        <span className={styles.resultSectionBadge} style={{ color: section.color, background: `${section.color}15`, border: `1px solid ${section.color}35` }}>
          {section.items.length} findings
        </span>
      </div>
      <ul className={styles.resultList}>
        {section.items.map((item, i) => (
          <li key={i} className={styles.resultListItem} style={{ animationDelay: `${index * 0.12 + i * 0.06}s` }}>
            <span className={styles.resultBullet} style={{ color: section.color }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ─── Main Page ──────────────────────────────────────────── */
export default function Home() {
  const [url, setUrl] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<AuditResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!url.trim()) return;
    console.log('Analyzing URL:', url);

    setLoading(true);
    setResult(null);
    setError(null);

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        // Use the error message from the API if present, else a generic one
        throw new Error(
          data?.error ?? `Request failed with status ${res.status}.`
        );
      }

      setResult(buildResult(url.trim(), data as ApiResponse));
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.';
      // Network-level error (no response)
      setError(
        message === 'Failed to fetch'
          ? 'Unable to reach the server. Check your connection and try again.'
          : message
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setUrl('');
    setResult(null);
    setError(null);
    setLoading(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleAnalyze();
  };

  return (
    <main className={styles.main}>
      {/* Background decorations */}
      <div className={styles.bgOrb1} aria-hidden="true" />
      <div className={styles.bgOrb2} aria-hidden="true" />
      <div className={styles.bgGrid} aria-hidden="true" />

      <div className={styles.container}>
        {/* Badge */}
        <div className={styles.badge}>
          <span className={styles.badgeDot} />
          Powered by AI
        </div>

        {/* Heading */}
        <h1 className={styles.title}>
          AI Website
          <span className={styles.titleAccent}> Audit Tool</span>
        </h1>

        <p className={styles.subtitle}>
          Instantly analyze any website for SEO, performance, accessibility,
          and more — powered by cutting-edge AI.
        </p>

        {/* Input card */}
        <div className={styles.card}>
          <label htmlFor="url-input" className={styles.label}>
            Enter a website URL
          </label>

          <div className={styles.inputRow}>
            <div className={styles.inputWrapper}>
              <svg className={styles.inputIcon} xmlns="http://www.w3.org/2000/svg" width="18" height="18"
                viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
              <input
                id="url-input"
                type="url"
                className={styles.input}
                placeholder="https://example.com"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={loading}
                aria-label="Website URL to audit"
                autoComplete="url"
              />
              {url && !loading && (
                <button className={styles.clearBtn} onClick={handleReset} aria-label="Clear URL">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24"
                    fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              )}
            </div>

            <button
              id="analyze-btn"
              className={styles.analyzeBtn}
              onClick={handleAnalyze}
              disabled={loading || !url.trim()}
              aria-busy={loading}
            >
              {loading ? (
                <><span className={styles.spinner} aria-hidden="true" />Analyzing…</>
              ) : (
                <>
                  Analyze
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"
                    fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
                  </svg>
                </>
              )}
            </button>
          </div>

          <p className={styles.hint}>Supports HTTP and HTTPS URLs. No sign-up required.</p>
        </div>

        {/* ── Error Banner ── */}
        {error && !loading && (
          <div className={styles.errorBanner} role="alert">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
              fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
              aria-hidden="true" className={styles.errorIcon}>
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span className={styles.errorMessage}>{error}</span>
            <button
              className={styles.errorDismiss}
              onClick={() => setError(null)}
              aria-label="Dismiss error"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        )}

        {/* ── Loading Skeletons ── */}
        {loading && (
          <div className={styles.resultsGrid}>
            <div className={styles.loadingLabel}>
              <span className={styles.spinner} aria-hidden="true" style={{ borderTopColor: 'var(--accent-primary)' }} />
              Running audit on <strong>{url}</strong>…
            </div>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        )}

        {/* ── Result Sections ── */}
        {result && !loading && (
          <>
            <div className={styles.resultsMeta}>
              <span className={styles.resultsMetaDot} />
              <span>Audit complete for <strong>{result.url}</strong></span>
              <button className={styles.newAuditBtn} onClick={handleReset}>New audit</button>
            </div>

            <div className={styles.resultsGrid}>
              {result.sections.map((section, i) => (
                <ResultCard key={section.id} section={section} index={i} />
              ))}
            </div>
          </>
        )}

        {/* Feature pills */}
        {!result && !loading && (
          <div className={styles.features}>
            {['SEO Analysis', 'Performance', 'Accessibility', 'Security', 'Core Web Vitals'].map((f) => (
              <span key={f} className={styles.featurePill}>{f}</span>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
