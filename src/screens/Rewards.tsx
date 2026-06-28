import { useStore } from '../lib/store';
import { buildAchievements, REWARDS_CATALOG } from '../lib/achievements';
import { Trophy, Lock, Gift } from 'lucide-react';

export default function Rewards({ toast }: { toast: (m: string) => void }) {
  const { state, addPoints } = useStore();
  const achievements = buildAchievements(state);
  const unlocked = achievements.filter(a => a.unlocked).length;

  const redeem = (cost: number, title: string) => {
    if (state.points < cost) { toast('Aún no tienes puntos suficientes'); return; }
    addPoints(-cost);
    toast(`¡Canjeaste: ${title}! 🎁`);
  };

  return (
    <div className="fade-in">
      <div className="topbar"><h1>Recompensas</h1></div>
      <div className="screen" style={{ paddingTop: 0 }}>

        {/* Points hero */}
        <div className="card" style={{ background: 'linear-gradient(135deg,#6c5ce7,#5849c2)', border: 'none', color: '#fff', textAlign: 'center', padding: 24 }}>
          <Trophy size={30} style={{ margin: '0 auto' }} />
          <div style={{ fontSize: 38, fontWeight: 800, marginTop: 6 }}>{state.points}</div>
          <div style={{ fontSize: 13, opacity: .85, fontWeight: 600 }}>puntos acumulados</div>
          <div style={{ fontSize: 12, opacity: .8, marginTop: 8 }}>
            {unlocked} de {achievements.length} logros desbloqueados
          </div>
        </div>

        <div className="section-title">Logros</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {achievements.map(a => (
            <div key={a.id} className="card" style={{ padding: 16, textAlign: 'center', opacity: a.unlocked ? 1 : .55, position: 'relative' }}>
              <div style={{ fontSize: 30, filter: a.unlocked ? 'none' : 'grayscale(1)' }}>{a.icon}</div>
              <div style={{ fontWeight: 700, fontSize: 13.5, marginTop: 6 }}>{a.title}</div>
              <div className="muted" style={{ fontSize: 11.5, marginTop: 3, lineHeight: 1.4 }}>{a.desc}</div>
              {a.unlocked
                ? <div className="pill" style={{ background: 'var(--green-soft)', color: 'var(--green)', marginTop: 8, display: 'inline-block' }}>{a.reward}</div>
                : <div className="row gap8" style={{ justifyContent: 'center', marginTop: 8, color: 'var(--ink-3)', fontSize: 11, fontWeight: 600 }}><Lock size={12} /> Bloqueado</div>}
            </div>
          ))}
        </div>

        <div className="section-title">Canjea tus puntos</div>
        {REWARDS_CATALOG.map(r => {
          const can = state.points >= r.cost;
          return (
            <div key={r.id} className="card row between">
              <div className="row gap12">
                <div className="cdot" style={{ background: 'var(--amber-soft)', fontSize: 18 }}>{r.icon}</div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{r.title}</div>
                  <div className="muted" style={{ fontSize: 12 }}>{r.cost} puntos</div>
                </div>
              </div>
              <button className="btn" disabled={!can} style={{ width: 'auto', padding: '9px 16px', fontSize: 13, background: can ? 'var(--violet)' : 'var(--border)', color: can ? '#fff' : 'var(--ink-3)' }}
                onClick={() => redeem(r.cost, r.title)}>
                <Gift size={15} /> Canjear
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
