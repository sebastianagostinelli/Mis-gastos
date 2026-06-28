import { useState } from 'react';
import { useStore } from '../lib/store';
import { Mail, Check, RefreshCw, Trash2, ChevronLeft } from 'lucide-react';

const PRESETS: Record<string, string> = {
  Gmail: 'imap.gmail.com',
  Outlook: 'imap-mail.outlook.com',
  Yahoo: 'imap.mail.yahoo.com',
};

export default function Profile({ toast, go }: { toast: (m: string) => void; go: (s: string) => void }) {
  const { state, connectEmail, loadDemo, reset, addPoints } = useStore();
  const [provider, setProvider] = useState('Gmail');
  const [email, setEmail] = useState(state.emailAddress);
  const [pass, setPass] = useState('');
  const [syncing, setSyncing] = useState(false);

  const connect = () => {
    if (!email) { toast('Ingresa tu correo'); return; }
    connectEmail(email);
    if (!state.emailConnected) addPoints(100);
    toast('Correo conectado ✓ +100 puntos');
  };

  const sync = () => {
    setSyncing(true);
    setTimeout(() => { setSyncing(false); toast('Bandeja revisada · 0 gastos nuevos'); }, 1600);
  };

  return (
    <div className="fade-in">
      <div className="topbar">
        <div className="row gap8">
          <ChevronLeft size={24} style={{ cursor: 'pointer' }} onClick={() => go('home')} />
          <h1>Perfil</h1>
        </div>
      </div>
      <div className="screen" style={{ paddingTop: 0 }}>

        <div className="card row gap12" style={{ alignItems: 'center' }}>
          <div className="avatar" style={{ width: 54, height: 54, fontSize: 20 }}>SA</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 16 }}>Sebastián Agostinelli</div>
            <div className="muted" style={{ fontSize: 13 }}>sagostinelli@inmarpacs.com.pe</div>
          </div>
        </div>

        <div className="section-title">Conexión de correo</div>
        <div className="card">
          {state.emailConnected && (
            <div className="card row gap8" style={{ background: 'var(--green-soft)', border: 'none', marginBottom: 14, padding: 12, color: 'var(--green)', fontWeight: 600, fontSize: 13 }}>
              <Check size={16} /> Conectado: {state.emailAddress}
            </div>
          )}
          <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
            {Object.keys(PRESETS).map(p => (
              <button key={p} className="pill" onClick={() => setProvider(p)} style={{
                flex: 1, padding: '9px 0', border: '1px solid',
                borderColor: provider === p ? 'var(--violet)' : 'var(--border)',
                background: provider === p ? 'var(--violet-soft)' : '#fff',
                color: provider === p ? 'var(--violet-dark)' : 'var(--ink-2)',
              }}>{p}</button>
            ))}
          </div>
          <div className="field"><label>Correo</label>
            <input value={email} onChange={e => setEmail(e.target.value)} placeholder="tucorreo@gmail.com" /></div>
          <div className="field"><label>Contraseña de aplicación</label>
            <input type="password" value={pass} onChange={e => setPass(e.target.value)} placeholder="••••••••" /></div>
          <div style={{ fontSize: 11.5, color: 'var(--amber)', background: 'var(--amber-soft)', padding: 10, borderRadius: 10, marginBottom: 12, lineHeight: 1.5 }}>
            Servidor IMAP: {PRESETS[provider]} · Gmail/Outlook requieren una "contraseña de aplicación".
          </div>
          <button className="btn" onClick={connect}><Mail size={17} /> {state.emailConnected ? 'Actualizar conexión' : 'Conectar correo'}</button>
          {state.emailConnected && (
            <button className="btn secondary" style={{ marginTop: 10 }} onClick={sync} disabled={syncing}>
              <RefreshCw size={16} className={syncing ? 'spin' : ''} /> {syncing ? 'Revisando bandeja…' : 'Sincronizar ahora'}
            </button>
          )}
        </div>

        <div className="section-title">Datos</div>
        <button className="btn secondary" onClick={() => { loadDemo(); toast('Datos de demo cargados'); }}>
          Cargar datos de demostración
        </button>
        <button className="btn danger" style={{ marginTop: 10 }} onClick={() => { reset(); toast('Cuenta reiniciada'); }}>
          <Trash2 size={16} /> Empezar de cero
        </button>

        <div className="muted" style={{ textAlign: 'center', fontSize: 11.5, marginTop: 22 }}>
          Mis Gastos · MVP v1.0
        </div>
      </div>
    </div>
  );
}
