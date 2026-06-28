import { useStore } from '../lib/store';
import { buildInsights } from '../lib/insights';
import { spentByCategory, totalSpent } from '../lib/insights';
import { CATEGORIES, fmt } from '../lib/categories';
import { Lightbulb, TrendingUp, AlertTriangle } from 'lucide-react';
import type { CategoryId } from '../lib/types';

export default function Insights() {
  const { state } = useStore();
  const insights = buildInsights(state);
  const byCat = spentByCategory(state);
  const spent = totalSpent(state) || 1;

  const ranked = Object.entries(byCat).sort((a, b) => b[1] - a[1]);

  const iconFor = (tone: string) =>
    tone === 'warn' ? AlertTriangle : tone === 'good' ? TrendingUp : Lightbulb;
  const colorFor = (tone: string) =>
    tone === 'warn' ? 'var(--red)' : tone === 'good' ? 'var(--green)' : 'var(--violet)';
  const softFor = (tone: string) =>
    tone === 'warn' ? 'var(--red-soft)' : tone === 'good' ? 'var(--green-soft)' : 'var(--violet-soft)';

  return (
    <div className="fade-in">
      <div className="topbar"><h1>Insights</h1></div>
      <div className="screen" style={{ paddingTop: 0 }}>

        {insights.map(ins => {
          const Icon = iconFor(ins.tone);
          return (
            <div key={ins.id} className="card row gap12" style={{ alignItems: 'flex-start' }}>
              <div className="cdot" style={{ background: softFor(ins.tone) }}>
                <Icon size={18} color={colorFor(ins.tone)} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 14.5 }}>{ins.title}</div>
                <div className="muted" style={{ fontSize: 13, marginTop: 4, lineHeight: 1.5 }}>{ins.body}</div>
              </div>
            </div>
          );
        })}

        <div className="section-title">¿En qué se va tu dinero?</div>
        <div className="card">
          {ranked.map(([cat, val]) => {
            const c = CATEGORIES[cat as CategoryId];
            const pct = Math.round((val / spent) * 100);
            return (
              <div key={cat} style={{ marginBottom: 14 }}>
                <div className="row between" style={{ marginBottom: 6 }}>
                  <div className="row gap8" style={{ fontSize: 13.5, fontWeight: 600 }}>
                    <span style={{ width: 10, height: 10, borderRadius: 3, background: c.color }} /> {c.label}
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 700 }}>{fmt(val)} <span className="muted" style={{ fontWeight: 500 }}>· {pct}%</span></div>
                </div>
                <div className="bar"><i style={{ width: `${pct}%`, background: c.color }} /></div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
