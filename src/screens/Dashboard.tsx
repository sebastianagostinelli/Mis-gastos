import { useStore } from '../lib/store';
import { CATEGORIES, fmt } from '../lib/categories';
import { spentByCategory, totalSpent, buildInsights } from '../lib/insights';
import { Donut, Ring } from '../components/Charts';
import { TrendingUp, TrendingDown, Lightbulb, ArrowRight, Sparkles } from 'lucide-react';
import type { CategoryId } from '../lib/types';

export default function Dashboard({ go }: { go: (s: string) => void }) {
  const { state } = useStore();
  const spent = totalSpent(state);
  const byCat = spentByCategory(state);
  const remaining = state.salary - spent;
  const saveRate = state.salary ? Math.round((remaining / state.salary) * 100) : 0;
  const goalPct = state.savingsGoal ? remaining / state.savingsGoal : 0;

  const slices = Object.entries(byCat)
    .sort((a, b) => b[1] - a[1])
    .map(([cat, val]) => ({ value: val, color: CATEGORIES[cat as CategoryId].color }));

  const insights = buildInsights(state).slice(0, 2);
  const recent = state.expenses.slice(0, 4);

  return (
    <div className="fade-in">
      <div className="topbar">
        <div>
          <div className="sub">¡Hola, Sebastián! 👋</div>
          <h1>Junio 2026</h1>
        </div>
        <div className="avatar" onClick={() => go('profile')}>SA</div>
      </div>

      <div className="screen" style={{ paddingTop: 0 }}>
        {/* Hero balance */}
        <div className="card" style={{ background: 'linear-gradient(135deg,#6c5ce7,#5849c2)', border: 'none', color: '#fff' }}>
          <div className="row between">
            <div>
              <div style={{ fontSize: 13, opacity: .85, fontWeight: 600 }}>Disponible este mes</div>
              <div style={{ fontSize: 32, fontWeight: 800, letterSpacing: '-1px', marginTop: 2 }}>{fmt(remaining)}</div>
              <div className="row gap8" style={{ marginTop: 8, fontSize: 12.5, fontWeight: 600 }}>
                {saveRate >= 0
                  ? <><TrendingUp size={15} /> Ahorrando {saveRate}% del salario</>
                  : <><TrendingDown size={15} /> Gastando de más</>}
              </div>
            </div>
            <Donut size={108} stroke={16} slices={slices}
              center={<><div style={{ fontSize: 10, color: '#fff', opacity: .8 }}>Gastado</div>
                <div style={{ fontSize: 14, fontWeight: 800, color: '#fff' }}>{fmt(spent).replace('S/ ', '')}</div></>} />
          </div>
        </div>

        {/* Savings goal */}
        <div className="card row gap12" style={{ alignItems: 'center' }}>
          <Ring pct={goalPct} color="#16a34a">
            <span style={{ color: '#16a34a' }}>{Math.min(Math.round(goalPct * 100), 100)}%</span>
          </Ring>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 15 }}>Meta de ahorro</div>
            <div className="muted" style={{ fontSize: 13, marginTop: 2 }}>
              {fmt(Math.max(remaining, 0))} de {fmt(state.savingsGoal)}
            </div>
            <button className="btn ghost" style={{ width: 'auto', padding: '8px 0', justifyContent: 'flex-start', fontSize: 13 }}
              onClick={() => go('budget')}>
              Ajustar meta <ArrowRight size={15} />
            </button>
          </div>
        </div>

        {/* Insights */}
        <div className="row between" style={{ margin: '22px 2px 12px' }}>
          <div className="section-title" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Sparkles size={17} color="#6c5ce7" /> Para ti
          </div>
          <button className="btn ghost" style={{ width: 'auto', padding: 0, fontSize: 13 }} onClick={() => go('insights')}>
            Ver todo <ArrowRight size={14} />
          </button>
        </div>
        {insights.map(ins => (
          <div key={ins.id} className="card row gap12" style={{ alignItems: 'flex-start' }}>
            <div className="cdot" style={{
              background: ins.tone === 'warn' ? 'var(--red-soft)' : ins.tone === 'good' ? 'var(--green-soft)' : 'var(--violet-soft)',
            }}>
              <Lightbulb size={18} color={ins.tone === 'warn' ? 'var(--red)' : ins.tone === 'good' ? 'var(--green)' : 'var(--violet)'} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 14 }}>{ins.title}</div>
              <div className="muted" style={{ fontSize: 13, marginTop: 3, lineHeight: 1.5 }}>{ins.body}</div>
            </div>
          </div>
        ))}

        {/* Recent */}
        <div className="row between" style={{ margin: '22px 2px 12px' }}>
          <div className="section-title" style={{ margin: 0 }}>Movimientos recientes</div>
          <button className="btn ghost" style={{ width: 'auto', padding: 0, fontSize: 13 }} onClick={() => go('expenses')}>
            Ver todo <ArrowRight size={14} />
          </button>
        </div>
        <div className="card" style={{ padding: 6 }}>
          {recent.map((e, i) => {
            const c = CATEGORIES[e.category];
            const Icon = c.icon;
            return (
              <div key={e.id} className="row gap12" style={{ padding: 12, borderBottom: i < recent.length - 1 ? '1px solid var(--border)' : 'none' }}>
                <div className="cdot" style={{ background: c.soft }}><Icon size={18} color={c.color} /></div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{e.merchant}</div>
                  <div className="muted" style={{ fontSize: 12 }}>
                    {c.label} · {e.source === 'email' ? '📧' : e.source === 'scan' ? '📸' : '✏️'}
                  </div>
                </div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>-{fmt(e.amount, e.currency)}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
