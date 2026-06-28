import { useState } from 'react';
import { useStore } from '../lib/store';
import { Wallet, Mail, Lock } from 'lucide-react';

export default function Login() {
  const { signIn, signUp } = useStore();
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setErr(''); setMsg('');
    if (!email || !pass) { setErr('Completa correo y contraseña'); return; }
    setBusy(true);
    const error = mode === 'in' ? await signIn(email, pass) : await signUp(email, pass);
    setBusy(false);
    if (error) {
      setErr(traducir(error));
    } else if (mode === 'up') {
      setMsg('¡Cuenta creada! Ahora inicia sesión.');
      setMode('in');
    }
  };

  return (
    <div className="app-frame" style={{ justifyContent: 'center', padding: 24 }}>
      <div style={{ textAlign: 'center', marginBottom: 28 }}>
        <div className="cdot" style={{ width: 72, height: 72, borderRadius: 22, background: 'var(--violet)', margin: '0 auto 16px' }}>
          <Wallet size={34} color="#fff" />
        </div>
        <h1 style={{ fontSize: 26, fontWeight: 800 }}>Mis Gastos</h1>
        <div className="muted" style={{ fontSize: 14, marginTop: 4 }}>Tu dinero, bajo control</div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', gap: 8, marginBottom: 18, background: 'var(--bg)', padding: 4, borderRadius: 12 }}>
          <button onClick={() => setMode('in')} style={tab(mode === 'in')}>Iniciar sesión</button>
          <button onClick={() => setMode('up')} style={tab(mode === 'up')}>Crear cuenta</button>
        </div>

        <div className="field">
          <label><Mail size={13} style={{ verticalAlign: -2, marginRight: 4 }} /> Correo</label>
          <input type="email" autoCapitalize="none" value={email} onChange={e => setEmail(e.target.value)} placeholder="tucorreo@gmail.com" />
        </div>
        <div className="field">
          <label><Lock size={13} style={{ verticalAlign: -2, marginRight: 4 }} /> Contraseña</label>
          <input type="password" value={pass} onChange={e => setPass(e.target.value)} placeholder="mínimo 6 caracteres" />
        </div>

        {err && <div style={{ color: 'var(--red)', fontSize: 13, marginBottom: 10, textAlign: 'center' }}>{err}</div>}
        {msg && <div style={{ color: 'var(--green)', fontSize: 13, marginBottom: 10, textAlign: 'center' }}>{msg}</div>}

        <button className="btn" onClick={submit} disabled={busy}>
          {busy ? 'Procesando…' : mode === 'in' ? 'Entrar' : 'Crear mi cuenta'}
        </button>
      </div>
    </div>
  );
}

function tab(active: boolean): React.CSSProperties {
  return {
    flex: 1, padding: '10px 0', borderRadius: 9, fontSize: 13.5, fontWeight: 600,
    background: active ? '#fff' : 'transparent',
    color: active ? 'var(--violet)' : 'var(--ink-3)',
    boxShadow: active ? 'var(--shadow)' : 'none',
  };
}

function traducir(e: string): string {
  if (e.includes('Invalid login')) return 'Correo o contraseña incorrectos';
  if (e.includes('already registered')) return 'Ese correo ya tiene cuenta';
  if (e.includes('at least 6')) return 'La contraseña debe tener al menos 6 caracteres';
  if (e.toLowerCase().includes('email')) return 'Revisa que el correo sea válido';
  return e;
}
