import { useState } from 'react';
import { useStore } from '../lib/store';
import { CATEGORIES, CATEGORY_LIST, fmt } from '../lib/categories';
import { Trash2, Plus, X } from 'lucide-react';
import type { CategoryId } from '../lib/types';

export default function Expenses({ toast }: { toast: (m: string) => void }) {
  const { state, deleteExpense, addExpense } = useStore();
  const [filter, setFilter] = useState<'all' | CategoryId>('all');
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ merchant: '', amount: '', category: 'food' as CategoryId });

  const list = state.expenses.filter(e => filter === 'all' || e.category === filter);

  const save = () => {
    const amt = parseFloat(form.amount);
    if (!form.merchant || !amt) { toast('Completa nombre y monto'); return; }
    addExpense({ merchant: form.merchant, amount: amt, category: form.category, currency: 'PEN', date: new Date().toISOString(), source: 'manual' });
    setForm({ merchant: '', amount: '', category: 'food' });
    setAdding(false);
    toast('Gasto agregado ✓');
  };

  return (
    <div className="fade-in">
      <div className="topbar">
        <h1>Gastos</h1>
        <button className="btn" style={{ width: 'auto', padding: '9px 14px', fontSize: 13 }} onClick={() => setAdding(true)}>
          <Plus size={16} /> Manual
        </button>
      </div>

      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', padding: '0 18px 12px' }}>
        <Chip active={filter === 'all'} onClick={() => setFilter('all')} label="Todos" />
        {CATEGORY_LIST.filter(c => c.id !== 'savings').map(c => (
          <Chip key={c.id} active={filter === c.id} onClick={() => setFilter(c.id)} label={c.label} color={c.color} />
        ))}
      </div>

      <div className="screen" style={{ paddingTop: 4 }}>
        {adding && (
          <div className="card fade-in">
            <div className="row between" style={{ marginBottom: 12 }}>
              <div style={{ fontWeight: 700 }}>Nuevo gasto manual</div>
              <X size={20} color="var(--ink-3)" onClick={() => setAdding(false)} style={{ cursor: 'pointer' }} />
            </div>
            <div className="field"><label>Comercio</label>
              <input value={form.merchant} onChange={e => setForm({ ...form, merchant: e.target.value })} placeholder="Ej. Starbucks" /></div>
            <div className="field"><label>Monto (S/)</label>
              <input type="number" inputMode="decimal" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} placeholder="0.00" /></div>
            <div className="field"><label>Categoría</label>
              <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value as CategoryId })}>
                {CATEGORY_LIST.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select></div>
            <button className="btn" onClick={save}>Guardar gasto</button>
          </div>
        )}

        {list.length === 0 && <div className="card muted" style={{ textAlign: 'center' }}>Sin gastos en esta categoría.</div>}

        {list.map(e => {
          const c = CATEGORIES[e.category];
          const Icon = c.icon;
          return (
            <div key={e.id} className="card row gap12" style={{ padding: 14 }}>
              <div className="cdot" style={{ background: c.soft }}><Icon size={18} color={c.color} /></div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{e.merchant}</div>
                <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>
                  {new Date(e.date).toLocaleDateString('es-PE', { day: '2-digit', month: 'short' })}
                  {' · '}{c.label}{' · '}{e.source === 'email' ? '📧 Email' : e.source === 'scan' ? '📸 Escaneo' : '✏️ Manual'}
                </div>
              </div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>-{fmt(e.amount, e.currency)}</div>
              <Trash2 size={17} color="var(--ink-3)" style={{ cursor: 'pointer' }} onClick={() => deleteExpense(e.id)} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Chip({ active, onClick, label, color }: { active: boolean; onClick: () => void; label: string; color?: string }) {
  return (
    <button onClick={onClick} className="pill" style={{
      whiteSpace: 'nowrap', border: '1px solid', flexShrink: 0,
      borderColor: active ? (color || 'var(--violet)') : 'var(--border)',
      background: active ? (color || 'var(--violet)') : '#fff',
      color: active ? '#fff' : 'var(--ink-2)', padding: '8px 14px',
    }}>{label}</button>
  );
}
