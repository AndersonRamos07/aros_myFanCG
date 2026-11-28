import React from 'react';
import { C, mono } from './ui';

/** Semicircular instrument gauge with tick marks and needle. */
export const Gauge = ({ value, max, label, unit, display }: { value: number | null; max: number; label: string; unit: string; display: string }) => {
    const r = 62, cx = 80, cy = 78;
    const frac = value === null ? 0 : Math.max(0, Math.min(1, value / max));
    const ang = (a: number) => Math.PI * (1 - a);
    const pt = (a: number, rr: number) => [cx + rr * Math.cos(ang(a)), cy - rr * Math.sin(ang(a))];
    const arc = (a0: number, a1: number, rr: number) => {
        const [x0, y0] = pt(a0, rr), [x1, y1] = pt(a1, rr);
        return `M${x0} ${y0} A${rr} ${rr} 0 0 1 ${x1} ${y1}`;
    };
    const ticks = Array.from({ length: 11 }, (_, i) => i / 10);
    const [nx, ny] = pt(frac, r - 14);
    return (
        <div style={{ textAlign: 'center', minWidth: 0 }}>
            <svg viewBox="0 0 160 96" width="100%" style={{ maxWidth: 180, display: 'block', margin: '0 auto' }} role="img" aria-label={`${label}: ${display} ${unit}`}>
                <path d={arc(0, 1, r)} stroke={C.track} strokeWidth="8" fill="none" strokeLinecap="round" />
                {value !== null && <path d={arc(0, Math.max(0.001, frac), r)} stroke={C.accent} strokeWidth="8" fill="none" strokeLinecap="round" />}
                {ticks.map((t) => {
                    const [x0, y0] = pt(t, r - 9), [x1, y1] = pt(t, r - (t * 10) % 5 === 0 ? 0 : 0);
                    const [a, b] = pt(t, r - ((Math.round(t * 10) % 5 === 0) ? 18 : 13));
                    return <line key={t} x1={x0} y1={y0} x2={a} y2={b} stroke={C.muted} strokeWidth={Math.round(t * 10) % 5 === 0 ? 2 : 1} data-x={x1 + y1} />;
                })}
                {value !== null && <line x1={cx} y1={cy} x2={nx} y2={ny} stroke={C.danger} strokeWidth="2.5" strokeLinecap="round" />}
                <circle cx={cx} cy={cy} r="5" fill={C.ink} />
            </svg>
            <div style={{ fontFamily: mono, fontSize: 22, fontWeight: 700, color: C.ink, lineHeight: 1.1 }}>{display}<span style={{ fontSize: 12, color: C.muted, marginLeft: 4 }}>{unit}</span></div>
            <div style={{ fontSize: 12, color: C.muted }}>{label}</div>
        </div>
    );
};

/** Odometer: digits in individual cells, like a mechanical counter. */
export const Odometer = ({ km }: { km: number }) => {
    const safe = Math.max(0, km);
    const whole = String(Math.floor(safe)).padStart(6, '0').split('');
    const decimal = Math.floor((safe - Math.floor(safe)) * 10).toString();
    const cell = (d: string, light: boolean) => (
        <span style={{ fontFamily: mono, fontSize: 28, fontWeight: 700, width: 26, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', background: light ? '#FFFFFF' : '#000', color: light ? '#000000' : '#FFFFFF', border: `1px solid ${C.line}`, borderRadius: 4 }}>{d}</span>
    );
    return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }} aria-label={`Hodômetro ${km} km`}>
            <div style={{ display: 'flex', gap: 3 }}>
                {whole.map((d, i) => <React.Fragment key={i}>{cell(d, false)}</React.Fragment>)}
                <span style={{ fontFamily: mono, fontSize: 28, fontWeight: 700, color: '#FFFFFF', alignSelf: 'flex-end', lineHeight: '40px' }}>,</span>
                {cell(decimal, true)}
            </div>
            <span style={{ fontFamily: mono, fontSize: 14, color: C.muted, fontWeight: 700 }}>km</span>
        </div>
    );
};

/** Segmented bar, like an instrument fuel/temperature indicator. */
export const Segments = ({ frac, color, n = 12 }: { frac: number; color: string; n?: number }) => {
    const on = Math.round(Math.max(0, Math.min(1, frac)) * n);
    return (
        <div style={{ display: 'flex', gap: 3, marginTop: 6 }} aria-hidden="true">
            {Array.from({ length: n }, (_, i) => (
                <div key={i} style={{ flex: 1, height: 10, borderRadius: 2, background: i < on ? color : C.track }} />
            ))}
        </div>
    );
};
