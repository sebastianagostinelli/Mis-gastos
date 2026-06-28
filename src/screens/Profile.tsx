import { useState } from 'react';
import { useStore } from '../lib/store';
import { Check, RefreshCw, LogOut, ChevronLeft, MailCheck } from 'lucide-react';

export default function Profile({ toast, go }: { toast: (m: string) => void; go: (s: string) => void }) {
  const { state, session, refresh, loadDemo, signOut } = useStore();
  const [syncing, setSyncing] = useState(false);
  const userEmail = session?.user?.email || '';
  const initials = userEmail.slice(0, 2).toUpperCase();

  const sync = async () => {
    setSyncing(true);
    await refresh();
    setSyncing(false);
    toast('Gastos actualizados desde la nube ✓');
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
          <div className="avatar" style={{ width: 54, height: 54, fontSize: 20 }}>{initials}</div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontWeight: 700, fontSize: 16 }}>Mi cuenta</div>
            <div className="muted" style={{ fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{userEmail}</div>
          </div>
        </div>

        <div className="section-title">Lectura automática de correo</div>
        <div className="card">
          <div className="card row gap8" style={{ background: 'var(--green-soft)', border: 'none', marginBottom: 14, padding: 12, color: 'var(--green)', fontWeight: 600, fontSize: 13 }}>
            <Check size={16} /> Conectado a Gmail
          </div>
          <div className="row gap12" style={{ alignItems: 'flex-start' }}>
            <div className="cdot" style={{ background: 'var(--violet-soft)' }}><MailCheck size={18} color="var(--violet)" /></div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 14 }}>El robot revisa tu correo solo</div>
              <div className="muted" style={{ fontSize: 12.5, marginTop: 3, lineHeight: 1.5 }}>
                Cada ~30 minutos busca compras y cobros en tu Gmail y los anota aquí automáticamente.
              </div>
            </div>
          </div>
          <button className="btn secondary" style={{ marginTop: 14 }} onClick={sync} disabled={syncing}>
            <RefreshCw size={16} className={syncing ? 'spin' : ''} /> {syncing ? 'Actualizando…' : 'Actualizar ahora'}
          </button>
        </div>

        <div className="section-title">Datos</div>
        <button className="btn secondary" onClick={async () => { await loadDemo(); toast('Datos de demostración cargados'); }}>
          Cargar datos de demostración
        </button>
        <button className="btn danger" style={{ marginTop: 10 }} onClick={async () => { await signOut(); }}>
          <LogOut size={16} /> Cerrar sesión
        </button>

        <div className="muted" style={{ textAlign: 'center', fontSize: 11.5, marginTop: 22 }}>
          Mis Gastos · v1.0 · {state.expenses.length} gastos registrados
        </div>
      </div>
    </div>
  );
}
