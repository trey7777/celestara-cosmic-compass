import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { ArrowUp, BrainCircuit, MapPin, Pencil, Save, Telescope, Trash2 } from 'lucide-react';
import { Page } from '@/components/AppShell';
import { Button } from '@/components/ui/button';
import { PetCard } from '@/components/PetCard';
import { game, useGame } from '@/lib/game';
import { usePet } from '@/hooks/usePet';
import { OBJECT_OPTIONS, referenceAnswer, type Answer, type Observer } from '@/lib/intelligence';
import { useSkySession, setSkySession, clearSkySession } from '@/lib/sky-session';
import { computeSky } from '@/lib/sky';
import { compass } from '@/lib/sky-brief';
import { meta } from '@/lib/meta';

export const Route = createFileRoute('/intelligence')({
  ssr: false,
  validateSearch: (raw): { about?: string } => typeof raw['about'] === 'string' && OBJECT_OPTIONS.includes(raw['about']) ? { about: raw['about'] } : {},
  head: () => meta('CELESTARA Intelligence', 'Calculated astronomy, historical mythology and your unique cosmic companion. Facts and CELESTARA fiction stay distinct.'),
  component: Intelligence,
});
const QUESTIONS = ['What am I looking at?', 'What is the sky like tonight?', 'Why is Draco a dragon?', 'What did Gnostic traditions say about Saturn?', 'How do I unlock the next sphere?', 'Tell me about my pet'];
const COLORS: Record<string,string> = { 'Astronomy': 'text-primary', 'History & myth': 'text-gold', 'CELESTARA fiction': 'text-violet', 'Reference limits': 'text-muted-foreground' };
type Message = { id: number; question: string; answer: Answer };

function Intelligence() {
  const g = useGame(), pet = usePet(g), session = useSkySession();
  const search = Route.useSearch(), navigate = Route.useNavigate();
  const about = search.about ?? session.focus ?? '';
  const topic = OBJECT_OPTIONS.includes(about) ? about : 'Moon';
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState('');
  const [locError, setLocError] = useState('');
  const [gpsBusy, setGpsBusy] = useState(false);
  const [coords, setCoords] = useState({ lat:'', lon:'' });
  const [renaming, setRenaming] = useState(false), [name, setName] = useState('');
  const [now, setNow] = useState(() => new Date());
  const bottom = useRef<HTMLDivElement>(null);
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(t); }, []);
  useEffect(() => { if (messages.length) bottom.current?.scrollIntoView({ block:'nearest' }); }, [messages]);
  const observer = session.observer;
  const sky = observer ? computeSky(now,observer.lat,observer.lon) : [];
  const home = pet ? sky.find(o=>o.id===pet.homeStar) : undefined;
  const homeNow = home ? `${home.alt.toFixed(1)}° ${home.alt > 0 ? 'above' : 'below'} horizon · ${compass(home.az)}` : undefined;
  const ask = (q: string) => {
    const text = q.trim().slice(0,500);
    if (!text) return;
    const answer = referenceAnswer(text, { date: new Date(), observer, about: topic, game:g, pet });
    setMessages(ms => [...ms, { id: (ms.at(-1)?.id ?? 0) + 1, question:text, answer }].slice(-20));
    setQuestion('');
  };
  const setObserver = (o: Observer) => { setSkySession(o,session.focus); setLocError(''); };
  const gps = () => {
    if (!navigator.geolocation) { setLocError('GPS is unavailable on this device.'); return; }
    setGpsBusy(true);
    navigator.geolocation.getCurrentPosition(p => { setObserver({ lat:p.coords.latitude,lon:p.coords.longitude,source:'GPS' }); setGpsBusy(false); }, () => { setLocError('Location was not available. You can enter coordinates instead.'); setGpsBusy(false); }, { timeout:10000,enableHighAccuracy:true });
  };
  return <Page kicker="Celestial reference · companion link" title="CELESTARA Intelligence">
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-y py-3">
      <div className="min-w-0 text-xs text-muted-foreground"><span className="text-gold">Reference mode</span> · AI conversation is unavailable while Cloud activation is blocked.</div>
      <Button asChild size="sm" variant="outline"><Link to="/"><Telescope/>Live Sky</Link></Button>
    </div>
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
      <section className="min-w-0" aria-label="Intelligence conversation">
        <label className="label-mono" htmlFor="topic">Current object</label>
        <div className="mt-2 flex items-center gap-3">
          <BrainCircuit className="h-6 w-6 shrink-0 text-primary"/>
          <select id="topic" className="min-w-0 flex-1 rounded-md border bg-background px-3 py-2 text-sm" value={topic} onChange={e => void navigate({ to:'/intelligence',search:{ about:e.target.value } })}>{OBJECT_OPTIONS.map(n=><option key={n}>{n}</option>)}</select>
        </div>
        <div className="my-4 flex flex-wrap gap-2">{QUESTIONS.map(q=><Button key={q} size="sm" variant="outline" className="h-auto max-w-full whitespace-normal text-left" onClick={()=>ask(q)}>{q}</Button>)}</div>
        <div className="min-h-32 border-y py-4" role="log" aria-live="polite" aria-label="Reference answers">
          {!messages.length && <div className="py-6 font-display text-lg text-muted-foreground">The sky, its stories, and your companion.</div>}
          {messages.map(m=><article key={m.id} className="mb-6 last:mb-0">
            <h2 className="border-l-2 border-primary pl-3 font-sans text-sm font-semibold">{m.question}</h2>
            <div className="mt-4 space-y-4">{m.answer.sections.map((s,i)=><div key={i}><h3 className={`font-mono text-[11px] uppercase ${COLORS[s.label]}`}>{s.label}</h3><p className="mt-1 whitespace-pre-line break-words text-sm leading-relaxed text-foreground/90">{s.text}</p></div>)}</div>
            {m.answer.sources.length > 0 && <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1">{m.answer.sources.map(s=><a key={s.url} className="text-[11px] text-muted-foreground underline underline-offset-2" href={s.url} target="_blank" rel="noreferrer">{s.name}</a>)}</div>}
            <p className="mt-2 font-mono text-[10px] text-muted-foreground">Reference answer · {m.answer.time.slice(0,16).replace('T',' ')} UTC</p>
          </article>)}
          <div ref={bottom}/>
        </div>
        <form className="mt-4 flex items-end gap-2" onSubmit={e=>{ e.preventDefault();ask(question); }}>
          <label htmlFor="question" className="sr-only">Ask CELESTARA Intelligence</label>
          <textarea id="question" aria-label="Ask CELESTARA Intelligence" rows={2} maxLength={500} className="min-w-0 flex-1 resize-none rounded-md border bg-input/20 p-3 text-sm" placeholder="Ask about a star, its myth, your journey or pet…" value={question} onChange={e=>setQuestion(e.target.value)}/>
          <Button type="submit" size="icon" title="Ask" aria-label="Ask" disabled={!question.trim()}><ArrowUp/></Button>
        </form>
        <div className="mt-2 flex justify-between text-[11px] text-muted-foreground"><span>{question.length}/500</span><Button size="icon" variant="ghost" title="Clear conversation" aria-label="Clear conversation" disabled={!messages.length} onClick={()=>setMessages([])}><Trash2/></Button></div>
      </section>
      <aside className="min-w-0 border-t pt-6 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
        <div className="label-mono mb-3 text-violet">Your companion · fiction</div>
        {pet ? <>
          <PetCard pet={pet} homeNow={homeNow}/>
          <div className="mt-2 flex items-center justify-between gap-2"><span className="font-mono text-[10px] text-muted-foreground">LINK {g.petSeed?.slice(0,8).toUpperCase()} · device saved</span><Button size="icon" variant="ghost" title="Rename companion" aria-label="Rename companion" onClick={()=>{ setName(pet.name);setRenaming(!renaming); }}><Pencil/></Button></div>
          {renaming && <form className="mt-2 flex gap-2" onSubmit={e=>{ e.preventDefault();if(game.renamePet(name)) setRenaming(false); }}><input aria-label="Companion name" maxLength={24} value={name} onChange={e=>setName(e.target.value)} className="min-w-0 flex-1 rounded-md border bg-input/20 px-2 text-sm"/><Button type="submit" size="icon" title="Save name" aria-label="Save companion name" disabled={!name.trim()}><Save/></Button></form>}
        </> : <div className="space-y-3"><p className="text-sm text-muted-foreground">No explorer identity yet.</p><Button asChild><Link to="/character">Initialise identity</Link></Button></div>}
        <section className="mt-6 border-t pt-4" aria-label="Observer location">
          <div className="label-mono text-primary">Observer origin</div>
          {observer ? <><p className="mt-2 font-mono text-xs">{observer.lat.toFixed(3)}°, {observer.lon.toFixed(3)}° · {observer.source}</p><p className="mt-1 text-[11px] text-muted-foreground">Calculated directions. Weather and obstructions unknown. Location stays in this session.</p><Button variant="ghost" size="sm" className="mt-2" onClick={clearSkySession}>Clear location</Button></> : <><p className="mt-2 text-xs text-muted-foreground">Location off · current directions unavailable</p><Button size="sm" variant="outline" className="mt-3" disabled={gpsBusy} onClick={gps}><MapPin/>{gpsBusy ? 'Locating…' : 'Use my GPS'}</Button></>}
          <form className="mt-3 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] gap-2" onSubmit={e=>{ e.preventDefault();const lat=Number(coords.lat),lon=Number(coords.lon);if(!coords.lat.trim() || !coords.lon.trim() || !Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat)>90 || Math.abs(lon)>180) { setLocError('Enter latitude −90 to 90 and longitude −180 to 180.');return; }setObserver({lat,lon,source:'Manual'}); }}><input aria-label="Latitude" placeholder="Latitude" inputMode="decimal" value={coords.lat} onChange={e=>setCoords(v=>({...v,lat:e.target.value}))} className="w-full rounded-md border bg-input/20 px-2 py-2 text-xs"/><input aria-label="Longitude" placeholder="Longitude" inputMode="decimal" value={coords.lon} onChange={e=>setCoords(v=>({...v,lon:e.target.value}))} className="w-full rounded-md border bg-input/20 px-2 py-2 text-xs"/><Button type="submit" variant="outline" size="sm">Set</Button></form>
          {locError && <p className="mt-2 text-xs text-destructive" role="alert">{locError}</p>}
        </section>
      </aside>
    </div>
  </Page>;
}
