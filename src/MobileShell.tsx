import React from 'react';
import { C, font } from './ui';

export type Tab = 'painel' | 'historico' | 'veiculos';

const icons: Record<Tab, React.ReactNode> = {
    painel: <path d="M3 13h8V3H3zM13 21h8v-8h-8zM13 3v8h8V3zM3 21h8v-6H3z" />,
    historico: <><path d="M8 6h13" /><path d="M8 12h13" /><path d="M8 18h13" /><path d="M3 6h.01" /><path d="M3 12h.01" /><path d="M3 18h.01" /></>,
    veiculos: <><circle cx="5.5" cy="17" r="3.5" /><circle cx="18.5" cy="17" r="3.5" /><path d="M5.5 17 10 9h5l3.5 8" /><path d="M14 6h3" /></>,
};
const labels: Record<Tab, string> = { painel: 'Painel', historico: 'Histórico', veiculos: 'Veículos' };

interface Props {
    title: string;
    subtitle: string;
    tab: Tab;
    onTab: (t: Tab) => void;
    onAdd?: () => void;
    children: React.ReactNode;
    overlay?: React.ReactNode;
}

export const MobileShell = ({ title, subtitle, tab, onTab, onAdd, children, overlay }: Props) => (
    <div style={{ minHeight: '100vh', background: '#000000', fontFamily: font, display: 'flex', justifyContent: 'center' }}>
        <div style={{ width: '100%', maxWidth: 430, minHeight: '100vh', background: C.bg, position: 'relative', display: 'flex', flexDirection: 'column', boxShadow: '0 0 0 1px #2B2D30' }}>
            <header style={{ position: 'sticky', top: 0, zIndex: 5, background: C.bg, padding: '14px 16px 10px', borderBottom: `1px solid ${C.line}` }}>
                <h1 style={{ fontSize: 20, margin: 0, color: C.ink }}>{title}</h1>
                <div style={{ fontSize: 13, color: C.muted }}>{subtitle}</div>
            </header>
            <main style={{ flex: 1, padding: '0 16px 96px' }}>{children}</main>
            {onAdd && (
                <button onClick={onAdd} aria-label="Novo registro"
                    style={{ position: 'fixed', bottom: 78, right: 'max(16px, calc(50vw - 199px))', width: 56, height: 56, borderRadius: 28, border: 'none', background: C.accent, color: C.accentInk, cursor: 'pointer', boxShadow: '0 3px 10px rgba(0,0,0,.25)', zIndex: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14" /></svg>
                </button>
            )}
            <nav style={{ position: 'fixed', bottom: 0, width: '100%', maxWidth: 430, background: C.paper, borderTop: `1px solid ${C.line}`, display: 'flex', zIndex: 6, paddingBottom: 'env(safe-area-inset-bottom)' }}>
                {(Object.keys(labels) as Tab[]).map((t) => {
                    const on = tab === t;
                    return (
                        <button key={t} onClick={() => onTab(t)} aria-current={on ? 'page' : undefined}
                            style={{ flex: 1, height: 62, border: 'none', background: 'none', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 3, color: on ? C.accent : C.muted, fontWeight: on ? 700 : 500, fontSize: 12, fontFamily: font }}>
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{icons[t]}</svg>
                            {labels[t]}
                        </button>
                    );
                })}
            </nav>
            {overlay && (
                <div style={{ position: 'fixed', inset: 0, zIndex: 10, display: 'flex', justifyContent: 'center', background: 'rgba(0,0,0,.6)' }}>
                    <div style={{ width: '100%', maxWidth: 430, background: C.bg, overflowY: 'auto' }}>{overlay}</div>
                </div>
            )}
        </div>
    </div>
);
