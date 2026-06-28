import { useState } from 'react';
import { useStore, suggestBudgets } from '../lib/store';
import { CATEGORIES, fmt } from '../lib/categories';
import { spentByCategory } from '../lib/insights';
import { Wand2, PiggyBank } from 'lucide-react';
import type { CategoryId } from '../lib/types';

export default function Budget({ toast }: { toast: (m: string) => void }) {
  const { state, setSalary, setBudgets, setBudget, setSavingsGoal } = useStore();
  const [salaryInput, setSalaryInput] = useState(String(state.salary || ''));
  const [goalInput, setGoalInput] = useState(String(state.savingsGoal || ''));
  const byCat = spentByCategory(state);

  const totalBudget = state.budgets.reduce((a, b) => a + b.limit, 0);
  const planned = totalBudget + state.savingsGoal;

  const applySalary = () => {
    const n = parseFloat(salaryInput) || 0;
    setSalary(n);
    setSavingsGoal(parseFloat(goalInput) || Math.round(n * 0.2));
    toast('Salario actualizado ✓');
  };

  const autoSplit = () => {
    const n = parseFloat(salaryInput) || state.salary;
    if (!n) { toast('Primero ingresa tu salario'); return; }
    setSalary(n);
    setBudgets(suggestBudgets(n));
    setSavingsGoal(Math.round(n * 0.2));
    setGoalInput(String(Math.round(n * 0.2)));
    toast('Presupuesto 50/30/20 aplicado 🎯');
  };

  return (
    <div className="fade-in">
      <div className="topbar"><h1>Mi presupuesto</h1></div>
      <div className="screen" style={{ paddingTop: 0 }}>

        <div className="card">
          <div className="field" style={{ marginBottom: 10 }}>
            <label>Salario mensual</label>
            <input type="number" inputMode="decimal" value={salaryInput}
              onChange={e => setSalaryInput(e.target.value)} placeholder="4500" />
          </div>
          <div className="field" style={{ marginBottom: 12 }}>
            <label>Meta de ahorro mensual</label>
            <input type="number" inputMode="decimal" value={goalInput}
              onChange={e => setGoalInput(e.target.value)} placeholder="900" />
          </div>
          <div className="row gap8">
            <button className="btn secondary" onClick={applySalary}>Guardar</button>
            <button className="btn" onClick={autoSplit}><Wand2 size={17} /> Auto 50/30/20</button>
          </div>
          <div className="muted" style={{ fontSize: 12, marginTop: 10, lineHeight: 1.5, textAlign: 'center' }}>
            50% necesidades · 30% gustos · 20% ahorro
          </div>
        </div>

        {state.salary > 0 && (
          <div className="card row between" style={{ background: 'var(--violet-soft)', border: 'none' }}>
            <div className="row gap12">
              <div className="cdot" style={{ background: '#fff' }}><PiggyBank size={18} color="var(--violet)" /></div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--violet-dark)' }}>Ahorro programado</div>
                <div style={{ fontSize: 12, color: 'var(--violet-dark)', opacity: .8 }}>
                  {planned <= state.salary ? `Te sobran ${fmt(state.salary - planned)}` : `Excede tu salario por ${fmt(planned - state.salary)}`}
                </div>
              </div>
            </div>
            <div style={{ fontWeight: 800, fontSize: 18, color: 'var(--violet-dark)' }}>{fmt(state.savingsGoal)}</div>
          </div>
        )}

        <div className="section-title">Presupuesto por categoría</div>
        {state.budgets.length === 0 && (
          <div className="card muted" style={{ textAlign: 'center', fontSize: 13 }}>
            Usa "Auto 50/30/20" para crear tu plan automáticamente.
          </div>
        )}
        {state.budgets.sort((a, b) => b.limit - a.limit).map(b => {
          const c = CATEGORIES[b.category];
          const Icon = c.icon;
          const used = byCat[b.category] || 0;
          const pct = b.limit ? Math.min(used / b.limit, 1) : 0;
          const over = used > b.limit;
          return (
            <div key={b.category} className="card">
              <div className="row between" style={{ marginBottom: 10 }}>
                <div className="row gap12">
                  <div className="cdot" style={{ background: c.soft }}><Icon size={18} color={c.color} /></div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{c.label}</div>
                    <div className="muted" style={{ fontSize: 12 }}>{fmt(used)} de {fmt(b.limit)}</div>
                  </div>
                </div>
                <input type="number" value={b.limit} onChange={e => setBudget(b.category as CategoryId, parseFloat(e.target.value) || 0)}
                  style={{ width: 84, padding: 8, borderRadius: 10, border: '1px solid var(--border)', textAlign: 'right', fontSize: 14, fontWeight: 600 }} />
              </div>
              <div className="bar"><i style={{ width: `${pct * 100}%`, background: over ? 'var(--red)' : c.color }} /></div>
              {over && <div style={{ fontSize: 12, color: 'var(--red)', fontWeight: 600, marginTop: 6 }}>Excedido por {fmt(used - b.limit)}</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
