import React, { useState, useRef, useCallback, useEffect } from 'react';

const API_BASE = '/api';

const VOICES = [
  { id: 'en-US-AriaNeural', name: 'Aria', lang: 'English (US)', gender: 'Female' },
  { id: 'en-US-GuyNeural', name: 'Guy', lang: 'English (US)', gender: 'Male' },
  { id: 'en-US-JennyNeural', name: 'Jenny', lang: 'English (US)', gender: 'Female' },
  { id: 'en-US-DavisNeural', name: 'Davis', lang: 'English (US)', gender: 'Male' },
  { id: 'en-US-AmberNeural', name: 'Amber', lang: 'English (US)', gender: 'Female' },
  { id: 'en-US-AndrewNeural', name: 'Andrew', lang: 'English (US)', gender: 'Male' },
  { id: 'en-US-BrandonNeural', name: 'Brandon', lang: 'English (US)', gender: 'Male' },
  { id: 'en-US-ChristopherNeural', name: 'Christopher', lang: 'English (US)', gender: 'Male' },
  { id: 'en-US-CoraNeural', name: 'Cora', lang: 'English (US)', gender: 'Female' },
  { id: 'en-US-ElizabethNeural', name: 'Elizabeth', lang: 'English (US)', gender: 'Female' },
  { id: 'en-US-EricNeural', name: 'Eric', lang: 'English (US)', gender: 'Male' },
  { id: 'en-US-MichelleNeural', name: 'Michelle', lang: 'English (US)', gender: 'Female' },
  { id: 'en-GB-SoniaNeural', name: 'Sonia', lang: 'English (UK)', gender: 'Female' },
  { id: 'en-GB-RyanNeural', name: 'Ryan', lang: 'English (UK)', gender: 'Male' },
  { id: 'en-AU-NatashaNeural', name: 'Natasha', lang: 'English (AU)', gender: 'Female' },
  { id: 'en-AU-WilliamNeural', name: 'William', lang: 'English (AU)', gender: 'Male' },
];

/* SVG Icons */
const I = {
  Wave: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><path d="M2 12h2l3-9 4 18 4-18 3 9h4"/></svg>,
  Volume: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>,
  Mic: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>,
  Play: () => <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><polygon points="7 4 21 12 7 20 7 4"/></svg>,
  Pause: () => <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>,
  Download: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>,
  Copy: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>,
  Trash: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>,
  Sparkle: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/></svg>,
  Languages: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2v3"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/></svg>,
  Audio: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="w-4 h-4"><path d="M12 6v12"/><path d="M8 10v4"/><path d="M16 10v4"/><path d="M4 10v4"/><path d="M20 10v4"/></svg>,
  Upload: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>,
  File: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>,
  Record: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>,
  Check: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><polyline points="20 6 9 17 4 12"/></svg>,
  Alert: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>,
  Loader: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="w-5 h-5 animate-spin"><path d="M21 12a9 9 0 1 1-6.2-8.6"/></svg>,
  ChevDown: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="m6 9 6 6 6-6"/></svg>,
  Stop: () => <svg viewBox="0 0 24 24" fill="currentColor" className="w-7 h-7"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>,
  BigMic: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-9 h-9"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>,
};

/* Status Badge */
function StatusBadge({ status }: { status: 'idle' | 'loading' | 'success' | 'error' }) {
  const cls = { idle: 'badge badge-ready', loading: 'badge badge-loading', success: 'badge badge-success', error: 'badge badge-error' }[status];
  const label = { idle: 'Ready', loading: 'Processing...', success: 'Done', error: 'Error' }[status];
  return (
    <span className={cls}>
      {status === 'loading' && <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse-soft" />}
      {status === 'success' && <I.Check />}
      {status === 'error' && <I.Alert />}
      {label}
    </span>
  );
}

/* Waveform */
function Waveform({ active }: { active: boolean }) {
  return (
    <div className="flex items-center gap-[2px] h-5">
      {Array.from({ length: 20 }).map((_, i) => (
        <div key={i} className="w-[2px] rounded-full" style={{
          background: 'linear-gradient(to top, var(--pink), var(--primary))',
          height: active ? undefined : '3px',
          animation: active ? `waveform ${0.35 + Math.random() * 0.4}s ease-in-out infinite` : 'none',
          animationDelay: active ? `${i * 0.035}s` : '0s',
          minHeight: '3px', maxHeight: '18px',
        }} />
      ))}
    </div>
  );
}

/* Empty State */
function EmptyState({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="empty-state animate-fade-in">
      <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4" style={{ background: 'linear-gradient(135deg, #FADADD, var(--lavender))', color: 'var(--primary)' }}>{icon}</div>
      <p className="text-sm font-semibold mb-1" style={{ color: 'var(--text)' }}>{title}</p>
      <p className="text-xs max-w-[240px]" style={{ color: 'var(--text-muted)' }}>{desc}</p>
    </div>
  );
}

/* TTS Panel */
function TTSPanel() {
  const [text, setText] = useState('');
  const [voice, setVoice] = useState('en-US-AriaNeural');
  const [speed, setSpeed] = useState(1.0);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [history, setHistory] = useState<{ text: string; url: string; time: string }[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const charCount = text.length;
  const selectedVoice = VOICES.find(v => v.id === voice);

  const generateSpeech = useCallback(async () => {
    if (!text.trim()) return;
    setStatus('loading');
    try {
      const res = await fetch(`${API_BASE}/tts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text.trim(), voice, speed }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);
      setStatus('success');
      setHistory(prev => [{ text: text.slice(0, 80), url, time: new Date().toLocaleTimeString() }, ...prev].slice(0, 8));
    } catch { setStatus('error'); }
  }, [text, voice, speed]);

  const togglePlay = useCallback(() => {
    if (!audioUrl) return;
    if (!audioRef.current) { audioRef.current = new Audio(audioUrl); audioRef.current.onended = () => setIsPlaying(false); }
    if (isPlaying) { audioRef.current.pause(); setIsPlaying(false); } else { audioRef.current.play(); setIsPlaying(true); }
  }, [audioUrl, isPlaying]);

  const downloadAudio = useCallback(() => {
    if (!audioUrl) return;
    const a = document.createElement('a'); a.href = audioUrl; a.download = `speakai-${Date.now()}.mp3`; a.click();
  }, [audioUrl]);

  useEffect(() => {
    if (audioUrl) { if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; } setIsPlaying(false); }
  }, [audioUrl]);

  return (
    <div className="page-layout">
      {/* Left: Input */}
      <div className="card flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white" style={{ background: 'linear-gradient(135deg, var(--pink), var(--primary))' }}><I.Volume /></div>
            <div>
              <h2 className="text-base font-bold" style={{ color: 'var(--text)' }}>Text to Speech</h2>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Convert text into natural voice audio</p>
            </div>
          </div>
          <StatusBadge status={status} />
        </div>

        {/* Textarea — fixed 360px */}
        <div className="relative">
          <textarea value={text} onChange={e => setText(e.target.value)} placeholder="Type or paste text to convert to speech..."
            className="input-field resize-none text-sm leading-relaxed pr-20"
            style={{ height: 360 }} />
          <div className="absolute bottom-3 right-3 flex items-center gap-2">
            <span className="text-xs font-medium" style={{ color: charCount > 5000 ? '#DC2626' : 'var(--text-muted)' }}>{charCount.toLocaleString()} / 5,000</span>
            {text.length > 0 && (
              <button onClick={() => setText('')} className="p-1.5 rounded-lg transition-all" style={{ color: 'var(--text-muted)' }} title="Clear">
                <I.Trash />
              </button>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-muted)' }}>Voice</label>
            <div className="relative">
              <select value={voice} onChange={e => setVoice(e.target.value)} className="select-field">
                {VOICES.map(v => <option key={v.id} value={v.id}>{v.name} — {v.lang}</option>)}
              </select>
              <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--text-muted)' }}><I.ChevDown /></div>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-muted)' }}>
              Speed <span style={{ color: 'var(--primary)' }}>{speed.toFixed(1)}x</span>
            </label>
            <input type="range" min={0.5} max={2.0} step={0.1} value={speed} onChange={e => setSpeed(parseFloat(e.target.value))} className="mt-1" />
            <div className="flex justify-between text-[10px] mt-1 font-medium" style={{ color: 'var(--text-muted)' }}><span>0.5x</span><span>1.0x</span><span>2.0x</span></div>
          </div>
        </div>

        {/* Generate */}
        <button onClick={generateSpeech} disabled={!text.trim() || status === 'loading'} className="btn btn-generate">
          {status === 'loading' ? <><I.Loader /> Generating...</> : <><I.Sparkle /> Generate Speech</>}
        </button>

        {/* History */}
        {history.length > 0 && (
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>Recent</h3>
            <div className="space-y-1 max-h-28 overflow-y-auto">
              {history.map((item, i) => (
                <button key={i} onClick={() => setText(item.text)} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl transition-all text-left" style={{ color: 'var(--text-muted)' }}>
                  <div className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: 'var(--lavender)', color: 'var(--primary)' }}><I.Audio /></div>
                  <span className="text-xs truncate flex-1 font-medium" style={{ color: 'var(--text)' }}>{item.text}</span>
                  <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{item.time}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Right: Audio Preview */}
      <div className="card card-right flex flex-col">
        {audioUrl ? (
          <div className="flex flex-col h-full">
            <p className="text-xs font-bold uppercase tracking-wider mb-4" style={{ color: 'var(--text-muted)' }}>Audio Preview</p>

            <div className="flex items-center gap-4 mb-5">
              <button onClick={togglePlay} className="w-14 h-14 rounded-2xl flex items-center justify-center text-white flex-shrink-0" style={{ background: 'linear-gradient(135deg, var(--pink), var(--primary))', boxShadow: '0 4px 20px rgba(124,90,237,0.3)' }}>
                {isPlaying ? <I.Pause /> : <I.Play />}
              </button>
              <div className="flex-1 min-w-0">
                <Waveform active={isPlaying} />
                <p className="text-xs mt-2 font-medium" style={{ color: 'var(--text-muted)' }}>{selectedVoice?.name} &middot; {speed}x</p>
              </div>
            </div>

            <audio controls src={audioUrl} className="mb-4" />

            <div className="flex gap-2 mt-auto">
              <button onClick={downloadAudio} className="btn btn-generate flex-1 py-3 text-sm">
                <I.Download /> Download MP3
              </button>
              <button onClick={() => navigator.clipboard.writeText(text)} className="btn btn-ghost px-4" title="Copy text">
                <I.Copy />
              </button>
            </div>

            <div className="mt-4 p-3 rounded-xl" style={{ background: 'var(--lavender)', border: '1px solid var(--border)' }}>
              <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                Generated with <span style={{ color: 'var(--primary)' }}>Edge TTS</span> &middot; {selectedVoice?.name} voice &middot; {speed}x speed
              </p>
            </div>
          </div>
        ) : (
          <EmptyState icon={<I.Volume />} title="No audio yet" desc="Enter text on the left and click Generate Speech to create audio" />
        )}
      </div>
    </div>
  );
}

/* STT Panel */
function STTPanel() {
  const [mode, setMode] = useState<'upload' | 'record'>('upload');
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState<string | null>(null);
  const [transcript, setTranscript] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [history, setHistory] = useState<{ text: string; time: string }[]>([]);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      chunksRef.current = [];
      mr.ondataavailable = e => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setAudioFile(new File([blob], `recording-${Date.now()}.webm`, { type: 'audio/webm' }));
        setAudioPreviewUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach(t => t.stop());
      };
      mr.start(); mediaRecorderRef.current = mr;
      setIsRecording(true); setRecordingTime(0);
      timerRef.current = setInterval(() => setRecordingTime(p => p + 1), 1000);
    } catch (e) { console.error('Mic denied', e); }
  }, []);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop(); setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  }, [isRecording]);

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) { setAudioFile(file); setAudioPreviewUrl(URL.createObjectURL(file)); setTranscript(''); setStatus('idle'); }
  }, []);

  const transcribe = useCallback(async () => {
    if (!audioFile) return;
    setStatus('loading');
    try {
      const fd = new FormData(); fd.append('audio', audioFile);
      const res = await fetch(`${API_BASE}/stt`, { method: 'POST', body: fd });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setTranscript(data.transcript || data.text || 'No transcript returned');
      setStatus('success');
      setHistory(prev => [{ text: (data.transcript || data.text || '').slice(0, 80), time: new Date().toLocaleTimeString() }, ...prev].slice(0, 8));
    } catch { setTranscript('Transcription failed. Please try again.'); setStatus('error'); }
  }, [audioFile]);

  const fmt = (s: number) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;
  useEffect(() => () => { if (timerRef.current) clearInterval(timerRef.current); }, []);

  return (
    <div className="page-layout">
      {/* Left: Input */}
      <div className="card flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white" style={{ background: 'linear-gradient(135deg, var(--pink), var(--primary))' }}><I.Mic /></div>
            <div>
              <h2 className="text-base font-bold" style={{ color: 'var(--text)' }}>Speech to Text</h2>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Transcribe audio into text</p>
            </div>
          </div>
          <StatusBadge status={status} />
        </div>

        {/* Mode Toggle */}
        <div className="tab-bar">
          <button onClick={() => setMode('upload')} className={`tab-btn ${mode === 'upload' ? 'active-tts' : ''}`}>
            <I.File /> Upload Audio
          </button>
          <button onClick={() => setMode('record')} className={`tab-btn ${mode === 'record' ? 'active-tts' : ''}`}>
            <I.Record /> Record Audio
          </button>
        </div>

        {/* Upload */}
        {mode === 'upload' && (
          <div onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all group flex flex-col items-center justify-center"
            style={{ borderColor: 'var(--border)', minHeight: 360, background: 'var(--card-bg)' }}>
            <input ref={fileInputRef} type="file" accept="audio/*" onChange={handleFileUpload} className="hidden" />
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center transition-all mb-3" style={{ background: 'var(--lavender)', color: 'var(--primary)' }}>
              <I.Upload />
            </div>
            <p className="text-sm font-semibold mb-1" style={{ color: 'var(--text)' }}>{audioFile ? audioFile.name : 'Click to upload or drag audio file'}</p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>MP3, WAV, OGG, WebM, M4A supported</p>
          </div>
        )}

        {/* Record */}
        {mode === 'record' && (
          <div className="flex flex-col items-center justify-center" style={{ minHeight: 360 }}>
            <button onClick={isRecording ? stopRecording : startRecording}
              className={`relative w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 ${isRecording ? 'rec-ring' : ''}`}
              style={{ background: isRecording ? '#FADADD' : 'var(--lavender)', border: `2px solid ${isRecording ? 'var(--pink)' : 'var(--border)'}`, color: isRecording ? 'var(--pink)' : 'var(--primary)' }}>
              {isRecording ? <I.Stop /> : <I.BigMic />}
            </button>
            <p className="text-sm mt-4 font-medium" style={{ color: 'var(--text)' }}>
              {isRecording ? <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full animate-pulse-soft" style={{ background: 'var(--pink)' }} />Recording {fmt(recordingTime)}</span> : 'Click to start recording'}
            </p>
          </div>
        )}

        {/* Preview */}
        {audioPreviewUrl && <audio controls src={audioPreviewUrl} />}

        {/* Transcribe */}
        <button onClick={transcribe} disabled={!audioFile || status === 'loading'} className="btn btn-secondary py-4 text-[15px]">
          {status === 'loading' ? <><I.Loader /> Transcribing...</> : <><I.Languages /> Transcribe Audio</>}
        </button>

        {/* History */}
        {history.length > 0 && (
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>Recent</h3>
            <div className="space-y-1 max-h-28 overflow-y-auto">
              {history.map((item, i) => (
                <button key={i} onClick={() => setTranscript(item.text)} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl transition-all text-left">
                  <div className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: '#FADADD', color: 'var(--pink)' }}><I.Audio /></div>
                  <span className="text-xs truncate flex-1 font-medium" style={{ color: 'var(--text)' }}>{item.text}</span>
                  <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{item.time}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Right: Transcript */}
      <div className="card card-right flex flex-col">
        {transcript ? (
          <div className="flex flex-col h-full">
            <div className="flex items-center justify-between mb-4">
              <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Transcript</p>
              <button onClick={() => navigator.clipboard.writeText(transcript)} className="p-2 rounded-xl transition-all" style={{ color: 'var(--text-muted)' }} title="Copy">
                <I.Copy />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 rounded-xl" style={{ background: 'var(--lavender)', border: '1px solid var(--border)' }}>
              <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: 'var(--text)' }}>{transcript}</p>
            </div>
            <button onClick={() => navigator.clipboard.writeText(transcript)} className="btn btn-secondary py-3 text-sm mt-4">
              <I.Copy /> Copy Transcript
            </button>
          </div>
        ) : (
          <EmptyState icon={<I.Mic />} title="No transcript yet" desc="Upload or record audio, then click Transcribe to get the text" />
        )}
      </div>
    </div>
  );
}

/* App */
type TabType = 'tts' | 'stt';

export default function App() {
  const [tab, setTab] = useState<TabType>('tts');

  return (
    <div style={{ background: 'linear-gradient(135deg, #FFF7FC 0%, #FDE8F0 25%, #F0E4FD 60%, #E8E0FF 100%)', minHeight: '100vh', padding: '20px 24px 32px' }}>
      {/* Header */}
      <div style={{ maxWidth: 1440, margin: '0 auto 24px' }} className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-white" style={{ background: 'linear-gradient(135deg, var(--pink), var(--primary))', boxShadow: '0 4px 20px rgba(124,90,237,0.2)' }}><I.Wave /></div>
          <div>
            <h1 className="text-lg font-bold gradient-text leading-tight">SpeakAI</h1>
            <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>AI Voice Studio</p>
          </div>
        </div>

        <div className="tab-bar">
          <button onClick={() => setTab('tts')} className={`tab-btn ${tab === 'tts' ? 'active-tts' : ''}`}>
            <I.Volume />
            <span className="hidden sm:inline">Text to Speech</span>
            <span className="sm:hidden">TTS</span>
          </button>
          <button onClick={() => setTab('stt')} className={`tab-btn ${tab === 'stt' ? 'active-stt' : ''}`}>
            <I.Mic />
            <span className="hidden sm:inline">Speech to Text</span>
            <span className="sm:hidden">STT</span>
          </button>
        </div>

        <span className="text-xs font-semibold px-3 py-1.5 rounded-xl" style={{ color: 'var(--text-muted)', background: 'rgba(255,255,255,0.6)', border: '1px solid var(--border)' }}>English</span>
      </div>

      {/* Main content */}
      <div style={{ maxWidth: 1440, margin: '0 auto' }}>
        {tab === 'tts' ? <TTSPanel /> : <STTPanel />}
      </div>
    </div>
  );
}
