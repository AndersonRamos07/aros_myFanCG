import React from 'react';

export const C = {
    bg: '#0B0B0C',
    paper: '#1A1B1D',
    ink: '#F2F2F2',
    inkOn: '#0B0B0C',
    muted: '#A8ABB0',
    line: '#3A3C40',
    track: '#2B2D30',
    accent: '#FFC21A',
    accentInk: '#0B0B0C',
    warn: '#F2C14E',
    warnBg: '#3A2F12',
    danger: '#FF7B72',
    dangerBg: '#3D1A1A',
    ok: '#4CC9A8',
};

export const font = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
export const mono = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

export const input: React.CSSProperties = {
    width: '100%',
    boxSizing: 'border-box',
    height: 38,
    padding: '0 10px',
    border: `1px solid ${C.line}`,
    borderRadius: 6,
    fontSize: 15,
    fontFamily: font,
    color: C.ink,
    background: C.paper,
    colorScheme: 'dark',
};

export const btn = (primary = false): React.CSSProperties => ({
    height: 38,
    padding: '0 16px',
    borderRadius: 6,
    border: primary ? `1px solid ${C.accent}` : `1px solid ${C.line}`,
    background: primary ? C.accent : C.paper,
    color: primary ? C.accentInk : C.ink,
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
    fontFamily: font,
    whiteSpace: 'nowrap',
});

export const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13, color: C.muted, fontWeight: 600 }}>
        {label}
        {children}
    </label>
);

export const H2 = ({ children }: { children: React.ReactNode }) => (
    <h2 style={{ fontSize: 17, margin: '0 0 12px', color: C.ink }}>{children}</h2>
);

export const Section = ({ children }: { children: React.ReactNode }) => (
    <section style={{ padding: '20px 0', borderTop: `1px solid ${C.line}` }}>{children}</section>
);

export const Dot = ({ color }: { color: string }) => (
    <svg width="10" height="10" aria-hidden="true" style={{ flexShrink: 0 }}>
        <circle cx="5" cy="5" r="5" fill={color} />
    </svg>
);
