import React from 'react';
import { Rec, TYPE_COLOR, TYPE_LABEL, brl, datef, kmf } from './data';
import { C, Dot, mono } from './ui';

interface Props {
    records: Rec[];
    onEdit: (r: Rec) => void;
    onDelete: (r: Rec) => void;
}

export const History = ({ records, onEdit, onDelete }: Props) => {
    if (records.length === 0)
        return <p style={{ color: C.muted, fontSize: 14, padding: '16px 0' }}>Nenhum registro encontrado com esses filtros.</p>;
    const sorted = [...records].sort((a, b) => (b.date === a.date ? b.km - a.km : b.date.localeCompare(a.date)));
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {sorted.map((r) => (
                <div
                    key={r.id}
                    style={{
                        background: C.paper,
                        border: `1px solid ${C.line}`,
                        borderRadius: 8,
                        padding: '10px 12px',
                        display: 'flex',
                        gap: 12,
                        alignItems: 'center',
                        flexWrap: 'wrap',
                    }}
                >
                    <div style={{ flex: '1 1 200px', minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: C.muted }}>
                            <Dot color={TYPE_COLOR[r.type]} /> {TYPE_LABEL[r.type]} · {datef(r.date)}
                        </div>
                        <div style={{ fontSize: 15, fontWeight: 600, color: C.ink, overflowWrap: 'anywhere' }}>{r.description}</div>
                        <div style={{ fontSize: 13, color: C.muted }}>
                            {kmf(r.km)}
                            {r.liters ? ` · ${r.liters.toString().replace('.', ',')} L · ${brl(r.value / r.liters)}/L` : ''}
                            {r.nextKm ? ` · próxima em ${kmf(r.nextKm)}` : ''}
                            {r.nextDate ? ` · até ${datef(r.nextDate)}` : ''}
                        </div>
                    </div>
                    <div style={{ fontFamily: mono, fontWeight: 700, fontSize: 16, color: '#FFFFFF' }}>{brl(r.value)}</div>
                    <div style={{ display: 'flex', gap: 4 }}>
                        <button onClick={() => onEdit(r)} style={iconBtn} aria-label="Editar registro" title="Editar">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
                        </button>
                        <button onClick={() => onDelete(r)} style={iconBtn} aria-label="Excluir registro" title="Excluir">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18" /><path d="M8 6V4h8v2" /><path d="M19 6l-1 14H6L5 6" /></svg>
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
};

export const iconBtn: React.CSSProperties = {
    width: 34,
    height: 34,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: `1px solid ${C.line}`,
    borderRadius: 6,
    background: C.paper,
    color: C.ink,
    cursor: 'pointer',
};
