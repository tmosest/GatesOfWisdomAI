import { useEffect, useState } from 'react';

type Mentor = { id: string; name: string; domains: string[]; principles: string[]; style: { tone: string } };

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

export default function Home() {
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [mentorsLoading, setMentorsLoading] = useState(true);
  const [weights, setWeights] = useState<Record<string, number>>({});
  const [question, setQuestion] = useState('How do I grow my income in 90 days?');
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState<any>(null);
  const base = process.env.NEXT_PUBLIC_API_URL || '/api';
  const [selected, setSelected] = useState<{ [id: string]: boolean }>({});


  function toggleMentor(id: string) {
    setSelected(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  }

  function fetchWithTimeout(url: string, opts: RequestInit = {}, ms = 360000) {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), ms);
    return fetch(url, { ...opts, signal: ctl.signal }).finally(() => clearTimeout(t));
  }

  async function safeJson(res: Response) {
    const isJson = res.headers.get('content-type')?.includes('application/json');
    const data = isJson ? await res.json() : await res.text();
    if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText} – ${isJson ? data?.message : data}`);
    return data;
  }

  useEffect(() => {
    (async () => {
      setMentorsLoading(true);
      try {
        const r = await fetch(`${base}/mentors`);
        const j = await safeJson(r);
        setMentors(j);
      } catch (e: any) {
        console.error('Mentors load failed:', e);
        alert(e.message);
      } finally {
        setMentorsLoading(false);
      }
    })();
  }, [base]);

  async function ask() {
    setLoading(true);
    setAnswer(null);
    const payload = { question, mentorWeights: weights };
    const started = Date.now();
    try {
      const res = await fetchWithTimeout(`${base}/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }, 120000);
      console.log('[UI] /ask ms=', Date.now() - started);
      const j = await safeJson(res);
      setAnswer(j);
    } catch (e: any) {
      console.error('Ask failed:', e);
      alert(`Ask failed: ${e.message}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container py-10">
      <h1 className="text-3xl font-bold mb-6">Council of Greats</h1>

      <div className="card mb-6">
        <label className="block text-sm font-medium mb-2">Your Question</label>
        <textarea className="input h-28" value={question} onChange={e => setQuestion(e.target.value)} />
        <div className="mt-4">
          <button
            className="btn disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={ask}
            disabled={loading || mentorsLoading}
            aria-busy={loading}
          >
            {loading ? <Spinner label="Consulting council…" /> : 'Ask Council'}
          </button>
        </div>
      </div>

      <div className="card mb-6">
        <h2 className="text-xl font-semibold mb-4">Pick Mentors</h2>

        {mentorsLoading ? (
          <div className="flex items-center justify-center py-6">
            <Spinner label="Loading mentors…" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {mentors.map(m => (
              <button
                key={m.id}
                onClick={() => toggleMentor(m.id)}
                className={`p-4 rounded-xl border ${(weights[m.id] ?? 0) > 0 ? 'border-blue-500 ring-2 ring-blue-200' : 'border-gray-300 dark:border-gray-700'} text-left`}
              >
                <div className="font-medium">{m.name}</div>
              <div className="text-xs opacity-70">
                 {(m.domains ?? []).join(" • ")}
              </div>
              <div className="text-xs mt-1 italic">
                {m.style?.tone ?? 'pragmatic'}
              </div>
              </button>
            ))}
          </div>
        )}

        {!mentorsLoading && mentors.length === 0 && (
          <p className="text-sm opacity-70 mt-3">No mentors found. Check your API connection and try reloading.</p>
        )}
      </div>

      {answer && (
        <div className="space-y-6">
          <div className="card">
            <h3 className="text-lg font-semibold mb-2">Council Synthesis</h3>
            <pre className="whitespace-pre-wrap text-sm">{answer.synthesis}</pre>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {answer.perMentor?.map((p: any, idx: number) => (
              <div key={idx} className="card">
                <h4 className="font-semibold mb-2">{p.name}</h4>
                <pre className="whitespace-pre-wrap text-sm">{p.answer}</pre>
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
