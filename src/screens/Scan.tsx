import { useRef, useState } from 'react';
import Tesseract from 'tesseract.js';
import { useStore } from '../lib/store';
import { CATEGORY_LIST, fmt } from '../lib/categories';
import { extractAmount, extractMerchant, guessCategory } from '../lib/parser';
import { Camera, Image as ImageIcon, Check, RotateCcw, Sparkles } from 'lucide-react';
import type { CategoryId } from '../lib/types';

type Phase = 'idle' | 'scanning' | 'review';

export default function Scan({ toast, go }: { toast: (m: string) => void; go: (s: string) => void }) {
  const { addExpense, addPoints } = useStore();
  const fileRef = useRef<HTMLInputElement>(null);
  const camRef = useRef<HTMLInputElement>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [progress, setProgress] = useState(0);
  const [img, setImg] = useState<string>('');
  const [form, setForm] = useState({ merchant: '', amount: '', category: 'food' as CategoryId });

  const handleFile = async (file: File) => {
    setImg(URL.createObjectURL(file));
    setPhase('scanning');
    setProgress(0);
    try {
      const { data } = await Tesseract.recognize(file, 'spa', {
        logger: m => { if (m.status === 'recognizing text') setProgress(Math.round(m.progress * 100)); },
      });
      const text = data.text || '';
      const amount = extractAmount(text);
      setForm({
        merchant: extractMerchant(text),
        amount: amount ? String(amount) : '',
        category: guessCategory(text),
      });
      setPhase('review');
    } catch {
      toast('No se pudo leer la imagen, ingresa los datos a mano');
      setForm({ merchant: '', amount: '', category: 'other' });
      setPhase('review');
    }
  };

  const confirm = () => {
    const amt = parseFloat(form.amount);
    if (!form.merchant || !amt) { toast('Revisa el monto y el comercio'); return; }
    addExpense({ merchant: form.merchant, amount: amt, category: form.category, currency: 'PEN', date: new Date().toISOString(), source: 'scan' });
    addPoints(50);
    toast('Boleta registrada · +50 puntos 🎉');
    reset();
    go('home');
  };

  const reset = () => { setPhase('idle'); setImg(''); setProgress(0); setForm({ merchant: '', amount: '', category: 'food' }); };

  return (
    <div className="fade-in">
      <div className="topbar"><h1>Escanear boleta</h1></div>
      <div className="screen" style={{ paddingTop: 0 }}>

        <input ref={camRef} type="file" accept="image/*" capture="environment" hidden
          onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])} />
        <input ref={fileRef} type="file" accept="image/*" hidden
          onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])} />

        {phase === 'idle' && (
          <>
            <div className="card" style={{ textAlign: 'center', padding: '38px 18px' }}>
              <div className="cdot" style={{ width: 72, height: 72, borderRadius: 22, background: 'var(--violet-soft)', margin: '0 auto 16px' }}>
                <Camera size={34} color="var(--violet)" />
              </div>
              <div style={{ fontWeight: 700, fontSize: 17 }}>Captura tu boleta o factura</div>
              <div className="muted" style={{ fontSize: 13.5, marginTop: 6, lineHeight: 1.5 }}>
                Toma una foto y la app leerá el monto, el comercio y la categoría automáticamente.
              </div>
            </div>
            <button className="btn" style={{ marginTop: 14 }} onClick={() => camRef.current?.click()}>
              <Camera size={18} /> Tomar foto
            </button>
            <button className="btn secondary" style={{ marginTop: 10 }} onClick={() => fileRef.current?.click()}>
              <ImageIcon size={18} /> Subir desde galería
            </button>
          </>
        )}

        {phase === 'scanning' && (
          <div className="card" style={{ textAlign: 'center', padding: '30px 18px' }}>
            {img && <img src={img} alt="" style={{ width: '100%', maxHeight: 220, objectFit: 'contain', borderRadius: 12, marginBottom: 18 }} />}
            <div className="row gap8" style={{ justifyContent: 'center', fontWeight: 700, fontSize: 15 }}>
              <Sparkles size={18} color="var(--violet)" /> Leyendo boleta… {progress}%
            </div>
            <div className="bar" style={{ marginTop: 14 }}><i style={{ width: `${progress}%`, background: 'var(--violet)' }} /></div>
          </div>
        )}

        {phase === 'review' && (
          <>
            {img && <img src={img} alt="" style={{ width: '100%', maxHeight: 180, objectFit: 'contain', borderRadius: 14, marginBottom: 14, background: '#fff', border: '1px solid var(--border)' }} />}
            <div className="card" style={{ background: 'var(--green-soft)', border: 'none', marginBottom: 14 }}>
              <div className="row gap8" style={{ color: 'var(--green)', fontWeight: 700, fontSize: 14 }}>
                <Check size={17} /> Datos detectados — revísalos y confirma
              </div>
            </div>
            <div className="card">
              <div className="field"><label>Comercio</label>
                <input value={form.merchant} onChange={e => setForm({ ...form, merchant: e.target.value })} /></div>
              <div className="field"><label>Monto detectado (S/)</label>
                <input type="number" inputMode="decimal" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })}
                  style={{ fontSize: 22, fontWeight: 700, color: 'var(--violet)' }} /></div>
              <div className="field" style={{ marginBottom: 4 }}><label>Categoría</label>
                <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value as CategoryId })}>
                  {CATEGORY_LIST.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                </select></div>
            </div>
            {form.amount && <div className="muted" style={{ textAlign: 'center', fontSize: 13, margin: '14px 0' }}>
              Se registrará un gasto de <b style={{ color: 'var(--ink)' }}>{fmt(parseFloat(form.amount) || 0)}</b>
            </div>}
            <button className="btn" style={{ marginTop: 6 }} onClick={confirm}><Check size={18} /> Confirmar gasto</button>
            <button className="btn ghost" style={{ marginTop: 6 }} onClick={reset}><RotateCcw size={16} /> Escanear otra</button>
          </>
        )}
      </div>
    </div>
  );
}
