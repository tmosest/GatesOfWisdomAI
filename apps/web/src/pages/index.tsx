import { useEffect, useMemo, useState } from 'react';

type MentorAPI = {
  id?: string | null;
  slug?: string | null;
  name?: string | null;
  domains?: string[] | string | null;
  style?: { tone?: string | null } | null;
};

type Mentor = {
  id: string;                 // exact key your backend expects (e.g., "melinda-gates")
  name: string;
  domains: string[];          // always an array for safe .join
  style: { tone?: string | null } | null;
};

type AskResponse = {
  synthesis?: string;
  perMentor?: Array<{ name?: string; answer?: string }>;
};

function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex items-center gap-2" role="status" aria-live="polite" aria-busy="true">
      <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="10" stroke="currentColor" opacity="0.25" strokeWidth="4" />
        <path d="M22 12a10 10 0 0 1-10 10" stroke="currentColor" strokeWidth="4" />
      </svg>
      {label && <span className="text-sm">{label}</span>}
    </div>
  );
}

const arrayify = (v: unknown): string[] => {
  if (Array.isArray(v)) return v.filter(Boolean).map(String);
  if (typeof v === 'string' && v.trim()) return [v.trim()];
  return [];
};

const getStableIdOrNull = (m: MentorAPI): string | null => {
  const key = (m.slug ?? m.id ?? '').trim();
  return key ? key : null;
};

const normalizeMentor = (m: MentorAPI): Mentor | null => {
  const id = getStableIdOrNull(m);
  if (!id) return null; // skip items without a usable id/slug
  return {
    id,
    name: String(m?.name ?? 'Unknown'),
    domains: arrayify(m?.domains),
    style: m?.style ?? null,
  };
};

export default function Home() {
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [mentorsLoading, setMentorsLoading] = useState(true);
  const [weights, setWeights] = useState<Record<string, number>>({});
  const [question, setQuestion] = useState('How do I grow my income in 90 days?');
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState<AskResponse | null>(null);
  const base = process.env.NEXT_PUBLIC_API_URL || '/api';
  const [selected, setSelected] = useState<Record<string, boolean>>({});

  const selectedIds = useMemo(
    () => Object.entries(selected).filter(([, v]) => v).map(([id]) => id),
    [selected]
  );

  function toggleMentor(id: string) {
    setSelected(prev => {
      const next = { ...prev, [id]: !prev[id] };
      return next;
    });
    // default weight to 1 when first selected
    setWeights(prev => (prev[id] == null ? { ...prev, [id]: 1 } : prev));
  }

  function fetchWithTimeout(url: string, opts: RequestInit = {}, ms = 360000) {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), ms);
    return fetch(url, { ...opts, signal: ctl.signal }).finally(() => clearTimeout(t));
  }

  async function safeJson(res: Response) {
    const isJson = res.headers.get('content-type')?.includes('application/json');
    const data = isJson ? await res.json() : await res.text();
    if (!res.ok) {
      const msg = isJson ? (data?.message || JSON.stringify(data)) : data;
      throw new Error(`HTTP ${res.status} ${res.statusText} – ${msg}`);
    }
    return data;
  }

  useEffect(() => {
    (async () => {
      setMentorsLoading(true);
      try {
        const r = await fetch(`${base}/mentors`);
        const raw = await safeJson(r);

        // Accept either an array or { mentors: [...] }
        const list: unknown = Array.isArray(raw) ? raw : (raw?.mentors ?? []);
        const cleaned: Mentor[] = (Array.isArray(list) ? list : [])
          .map((m: MentorAPI) => normalizeMentor(m))
          .filter((m): m is Mentor => m !== null);

        // Log IDs so you can confirm they match your curl examples
        console.table(cleaned.map(m => ({ id: m.id, name: m.name })));

        setMentors(cleaned);

        // If nothing is selected yet, auto-select all with weight=1 (optional, nice default)
        setSelected(prev => {
          if (Object.keys(prev).length > 0) return prev;
          return Object.fromEntries(cleaned.map(m => [m.id, true]));
        });
        setWeights(prev => {
          if (Object.keys(prev).length > 0) return prev;
          const baseWeights = Object.fromEntries(cleaned.map(m => [m.id, 1]));
          return { ...baseWeights, ...prev };
        });

      } catch (e: any) {
        console.error('Mentors load failed:', e);
        alert(e.message);
        setMentors([]);
      } finally {
        setMentorsLoading(false);
      }
    })();
  }, [base]);

  async function ask() {
    setLoading(true);
    setAnswer(null);

    // only send IDs that are both selected and known from /mentors
    const validIds = new Set(mentors.map(m => m.id));
    const chosen = selectedIds.filter(id => validIds.has(id));

    if (chosen.length === 0) {
      alert('Select at least one mentor.');
      setLoading(false);
      return;
    }

    // ensure every chosen mentor has a positive weight; default missing to 1
    const mentorWeights = Object.fromEntries(
      chosen.map(id => [id, Math.max(0.01, Number(weights[id] ?? 1))])
    );

    const payload = { question, mentorWeights };
    console.log('Payload to /ask:', payload);

    try {
      const res = await fetchWithTimeout(`${base}/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }, 120000);
      const j = await safeJson(res);
      setAnswer(j as AskResponse);
    } catch (e: any) {
      const msg = String(e.message || '');
      if (msg.includes('HTTP 400')) {
        alert('The server rejected the request (400). Double-check that the mentor IDs match those from /mentors.');
      } else {
        alert(`Ask failed: ${msg}`);
      }
      console.error('Ask failed:', e);
    } finally {
      setLoading(false);
    }
  }

  const canAsk = !mentorsLoading && !loading && mentors.length > 0;

  return (
    <main className="container py-10">
      <h1 className="text-3xl font-bold mb-6">Gates of Wisdom</h1>

      <div className="card mb-6">
        <label className="block text-sm font-medium mb-2">Your Question</label>
        <textarea
          className="input h-28"
          value={question}
          onChange={e => setQuestion(e.target.value)}
        />
        <div className="mt-4 flex items-center gap-3">
          <button
            className="btn disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={ask}
            disabled={!canAsk}
            aria-busy={loading}
          >
            {loading ? <Spinner label="Consulting council…" /> : 'Ask Council'}
          </button>
          <span className="text-xs opacity-70">
            {selectedIds.length} mentor{selectedIds.length === 1 ? '' : 's'} selected
          </span>
        </div>
      </div>

      <div className="card mb-6">
        <h2 className="text-xl font-semibold mb-4">Pick Mentors</h2>

        {mentorsLoading ? (
          <div className="flex items-center justify-center py-6">
            <Spinner label="Loading mentors…" />
          </div>
        ) : mentors.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {mentors.map(m => {
              const isSel = !!selected[m.id];
              const w = Number.isFinite(weights[m.id]) ? Number(weights[m.id]) : 1;
              return (
                <div
                  key={m.id}
                  className={`p-4 rounded-xl border ${isSel ? 'border-blue-500 ring-2 ring-blue-200' : 'border-gray-300 dark:border-gray-700'}`}
                >
                  <button
                    onClick={() => toggleMentor(m.id)}
                    className="text-left w-full"
                    aria-pressed={isSel}
                    aria-label={`Toggle ${m.name}`}
                  >
                    <div className="font-medium flex items-center gap-2">
                      <span>{m.name}</span>
                      {isSel && <span className="text-xs px-2 py-0.5 rounded-full bg-blue-600 text-white">Selected</span>}
                    </div>

                    <div className="text-xs opacity-70 mt-0.5">
                      {m.domains.length > 0 ? m.domains.join(' • ') : '—'}
                    </div>
                    <div className="text-xs mt-1 italic">
                      {m?.style?.tone ?? 'pragmatic'}
                    </div>
                  </button>

                  {isSel && (
                    <div className="mt-3">
                      <label className="text-xs block mb-1">Weight: {w.toFixed(2)}</label>
                      <input
                        type="range"
                        min={0}
                        max={2}
                        step={0.05}
                        value={w}
                        onChange={e => setWeights(prev => ({ ...prev, [m.id]: Number(e.target.value) }))}
                        className="w-full"
                        aria-label={`Weight for ${m.name}`}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-sm opacity-70 mt-3">No mentors found. Check your API connection and try reloading.</p>
        )}
      </div>

      {answer && (
        <div className="space-y-6">
          {(answer.synthesis?.trim()?.length ?? 0) > 0 && (
            <div className="card">
              <h3 className="text-lg font-semibold mb-2">Council Synthesis</h3>
              <pre className="whitespace-pre-wrap text-sm">{answer.synthesis}</pre>
            </div>
          )}

          {(Array.isArray(answer.perMentor) && answer.perMentor.length > 0) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {answer.perMentor!.map((p, idx) => (
                <div key={idx} className="card">
                  <h4 className="font-semibold mb-2">{p?.name ?? `Mentor ${idx + 1}`}</h4>
                  <pre className="whitespace-pre-wrap text-sm">{p?.answer ?? '—'}</pre>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </main>
  );
}
