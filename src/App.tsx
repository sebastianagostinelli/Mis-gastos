import { useState } from 'react';
import { StoreProvider, useStore } from './lib/store';
import Login from './screens/Login';
import Dashboard from './screens/Dashboard';
import Budget from './screens/Budget';
import Expenses from './screens/Expenses';
import Scan from './screens/Scan';
import Insights from './screens/Insights';
import Rewards from './screens/Rewards';
import Profile from './screens/Profile';
import { Home, Wallet, ScanLine, ListChecks, Trophy } from 'lucide-react';

type Screen = 'home' | 'budget' | 'expenses' | 'scan' | 'insights' | 'rewards' | 'profile';

function Shell() {
  const { session, ready } = useStore();
  const [screen, setScreen] = useState<Screen>('home');
  const [toastMsg, setToastMsg] = useState('');

  const toast = (m: string) => {
    setToastMsg(m);
    setTimeout(() => setToastMsg(''), 2200);
  };
  const go = (s: string) => setScreen(s as Screen);

  if (!ready) {
    return <div className="app-frame" style={{ alignItems: 'center', justifyContent: 'center', color: 'var(--ink-3)' }}>Cargando…</div>;
  }
  if (!session) return <Login />;

  return (
    <div className="app-frame">
      {screen === 'home' && <Dashboard go={go} />}
      {screen === 'budget' && <Budget toast={toast} />}
      {screen === 'expenses' && <Expenses toast={toast} />}
      {screen === 'scan' && <Scan toast={toast} go={go} />}
      {screen === 'insights' && <Insights />}
      {screen === 'rewards' && <Rewards toast={toast} />}
      {screen === 'profile' && <Profile toast={toast} go={go} />}

      {toastMsg && <div className="toast">{toastMsg}</div>}

      <nav className="bottom-nav">
        <NavBtn icon={Home} label="Inicio" active={screen === 'home'} onClick={() => go('home')} />
        <NavBtn icon={Wallet} label="Presupuesto" active={screen === 'budget'} onClick={() => go('budget')} />
        <button className="nav-fab" onClick={() => go('scan')} aria-label="Escanear">
          <ScanLine size={24} />
        </button>
        <NavBtn icon={ListChecks} label="Gastos" active={screen === 'expenses'} onClick={() => go('expenses')} />
        <NavBtn icon={Trophy} label="Logros" active={screen === 'rewards'} onClick={() => go('rewards')} />
      </nav>
    </div>
  );
}

function NavBtn({ icon: Icon, label, active, onClick }: {
  icon: typeof Home; label: string; active: boolean; onClick: () => void;
}) {
  return (
    <button className={`nav-btn ${active ? 'active' : ''}`} onClick={onClick}>
      <span className="ni"><Icon size={21} /></span>
      {label}
    </button>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
