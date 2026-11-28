import React from 'react';
import { Rec, RecType, TYPE_COLOR, TYPE_LABEL, brl, consumption, datef, kmf, today } from './data';
import { C, Dot, H2, Section, mono } from './ui';
import { Gauge, Odometer, Segments } from './Gauge';

interface Props {
    all: Rec[]; // all records of vehicle
    inPeriod: Rec[];
    currentKm: number;
    beforeByType?: React.ReactNode;
}

const Stat = ({ label, value, sub }: { label: string; value: string; sub?: string }) => (
    <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 13, color: C.muted }}>{label}</div>
        <div style={{ fontSize: 24, fontWeight: 700, fontFamily: mono, color: C.ink, margin: '2px 0' }}>{value}</div>
        {sub && <div style={{ fontSize: 12, color: C.muted }}>{sub}</div>}
    </div>
);

export const Dashboard = ({ all, inPeriod, currentKm, beforeByType }: Props) => {
    const total = inPeriod.reduce((s, r) => s + r.value, 0);
    const kms = inPeriod.map((r) => r.km);
    const driven = kms.length >= 2 ? Math.max(...kms) - Math.min(...kms) : 0;
    const perKm = driven > 0 ? total / driven : null;
    const kml = consumption(inPeriod);
    const liters = inPeriod.reduce((s, r) => s + (r.liters || 0), 0);

    const byType = (Object.keys(TYPE_LABEL) as RecType[]).map((t) => ({
        t,
        v: inPeriod.filter((r) => r.type === t).reduce((s, r) => s + r.value, 0),
        n: inPeriod.filter((r) => r.type === t).length,
    }));
    const max = Math.max(1, ...byType.map((b) => b.v));

    // Alerts: latest record per type with next due
    const alerts: { label: string; detail: string; level: 'late' | 'soon' | 'ok' }[] = [];
    (['oleo', 'manutencao'] as RecType[]).forEach((t) => {
        const last = all.filter((r) => r.type === t && (r.nextKm || r.nextDate)).sort((a, b) => b.km - a.km)[0];
        if (!last) return;
        const kmLeft = last.nextKm ? last.nextKm - currentKm : null;
        const daysLeft = last.nextDate ? Math.round((new Date(last.nextDate).getTime() - new Date(today()).getTime()) / 86400000) : null;
        const late = (kmLeft !== null && kmLeft <= 0) || (daysLeft !== null && daysLeft <= 0);
        const soon = (kmLeft !== null && kmLeft <= 300) || (daysLeft !== null && daysLeft <= 30);
        const parts: string[] = [];
        if (kmLeft !== null) parts.push(kmLeft > 0 ? `faltam ${kmf(kmLeft)} (em ${kmf(last.nextKm!)})` : `passou ${kmf(-kmLeft)} do previsto`);
        if (daysLeft !== null) parts.push(daysLeft > 0 ? `até ${datef(last.nextDate!)} (${daysLeft} dias)` : `venceu em ${datef(last.nextDate!)}`);
        alerts.push({ label: `Próxima ${t === 'oleo' ? 'troca de óleo' : 'manutenção'}: ${last.description}`, detail: parts.join(' ou '), level: late ? 'late' : soon ? 'soon' : 'ok' });
    });

    return (
        <>
            <section style={{ margin: '4px 0 16px', padding: '16px 12px 14px', background: C.paper, border: `1px solid ${C.line}`, borderRadius: 18 }} aria-label="Painel">
                <Odometer km={currentKm} />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 14 }}>
                    <Gauge value={kml} max={60} label="Consumo médio" unit="km/l" display={kml ? kml.toFixed(1).replace('.', ',') : '—'} />
                    <Gauge value={perKm} max={1} label="Custo por km" unit="R$" display={perKm ? perKm.toFixed(2).replace('.', ',') : '—'} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-around', gap: 8, marginTop: 12, paddingTop: 12, borderTop: `1px solid ${C.line}`, textAlign: 'center' }}>
                    <div><div style={{ fontFamily: mono, fontSize: 18, fontWeight: 700, color: C.ink }}>{brl(total)}</div><div style={{ fontSize: 12, color: C.muted }}>gasto · {inPeriod.length} reg.</div></div>
                    <div><div style={{ fontFamily: mono, fontSize: 18, fontWeight: 700, color: C.ink }}>{kmf(driven)}</div><div style={{ fontSize: 12, color: C.muted }}>rodados</div></div>
                    <div><div style={{ fontFamily: mono, fontSize: 18, fontWeight: 700, color: C.ink }}>{liters.toFixed(1).replace('.', ',')} L</div><div style={{ fontSize: 12, color: C.muted }}>abastecidos</div></div>
                </div>
                {alerts.length > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'center', gap: 14, marginTop: 12, flexWrap: 'wrap' }}>
                        {alerts.map((a, i) => {
                            const col = a.level === 'late' ? C.danger : a.level === 'soon' ? C.warn : C.ok;
                            return (
                                <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, color: col }}>
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 3 2 20h20z" /><path d="M12 10v4M12 17v.5" /></svg>
                                    {a.label.startsWith('Próxima troca') ? 'Óleo' : 'Manutenção'}: {a.level === 'late' ? 'atrasada' : a.level === 'soon' ? 'em breve' : 'em dia'}
                                </span>
                            );
                        })}
                    </div>
                )}
            </section>
            {alerts.length > 0 && (
                <Section>
                    <H2>Alertas</H2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {alerts.map((a, i) => (
                            <div
                                key={i}
                                style={{
                                    padding: '10px 12px',
                                    borderRadius: 8,
                                    borderLeft: `4px solid ${a.level === 'late' ? C.danger : a.level === 'soon' ? C.warn : C.ok}`,
                                    background: a.level === 'late' ? C.dangerBg : a.level === 'soon' ? C.warnBg : C.paper,
                                }}
                            >
                                <div style={{ fontWeight: 600, fontSize: 14, color: C.ink }}>{a.label}</div>
                                <div style={{ fontSize: 13, color: C.ink }}>
                                    {a.level === 'late' ? 'Atrasada: ' : a.level === 'soon' ? 'Em breve: ' : 'Em dia: '}
                                    {a.detail}
                                </div>
                            </div>
                        ))}
                    </div>
                </Section>
            )}
            {beforeByType}
            <Section>
                <H2>Gastos por tipo</H2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {byType.map((b) => (
                        <div key={b.t}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, gap: 8 }}>
                                <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#FFFFFF' }}>
                                    <Dot color={TYPE_COLOR[b.t]} /> {TYPE_LABEL[b.t]} <span style={{ color: '#FFFFFF' }}>({b.n})</span>
                                </span>
                                <span style={{ fontFamily: mono, fontWeight: 600, color: '#FFFFFF' }}>{brl(b.v)}</span>
                            </div>
                            <Segments frac={b.v / max} color={TYPE_COLOR[b.t]} />
                        </div>
                    ))}
                </div>
            </Section>
        </>
    );
};
