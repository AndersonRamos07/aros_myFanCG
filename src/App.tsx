/* Build prompt
App "Diário da Moto" (pt-BR), web responsivo e usável no Android pelo navegador (pode ser fixado na tela inicial).
Controle de atividades do veículo (moto): manutenções, compras de peças, trocas de óleo e abastecimentos,
cada registro com data, km no momento do registro, valor e descrição; abastecimento com litros (preço/L e km/l);
óleo/manutenção com próxima troca por km e/ou data (alertas atrasada / em breve / em dia).
Art direction (v5, painel de moto): painel de instrumentos — fundo preto (#0B0B0C), superfícies cinza-chumbo (#1A1B1D), texto claro, acento amarelo (#FFC21A) para ação primária e destaques; topo do painel como cluster de instrumentos: hodômetro com dígitos em células, mostradores semicirculares (consumo km/l, custo/km) com agulha, luzes-espia de alerta, barras segmentadas nos gastos por tipo,
números em fonte mono, seções separadas por fios finos, cores por tipo apenas em pontos e barras.
Primeira tela: painel da moto ativa (Honda CG 160 com histórico de exemplo), filtro de período (30/90/365 dias, tudo, desde data),
resumo (total, km rodados, custo/km, consumo), gastos por tipo, histórico filtrável por tipo e faixa de km, editar/excluir com Desfazer.
Vários veículos; dados salvos no navegador (localStorage); exportar CSV.
Sincronização (v3): dados privados do usuário na nuvem do app (Page Storage privado, tabela diario-moto), cópia local offline, versão mais recente vence.\nLayout de smartphone (v2): coluna de até 430px, cabeçalho fixo, barra de abas inferior (Painel, Histórico, Veículos),
botão flutuante "+" para novo registro, formulário em tela cheia, filtros de período em chips roláveis.
*/
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SyncState, errorText, pullCloud, pushCloud } from './sync';
import { downloadFile } from './download';
import { Db, Period, Rec, RecType, TYPE_LABEL, Vehicle, loadDb, periodStart, saveDb, uid } from './data';
import { C, Field, H2, Section, btn, input } from './ui';
import { MobileShell, Tab } from './MobileShell';
import { Dashboard } from './Dashboard';
import { History , iconBtn } from './History';
import { RecordForm } from './RecordForm';

export const App = () => {
    const [db, setDbState] = useState<Db>(loadDb);
    const [sync, setSync] = useState<SyncState>('carregando');
    const [syncErr, setSyncErr] = useState('');
    const pending = useRef<Db | null>(null);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const push = async (d: Db) => {
        setSync('salvando');
        try { await pushCloud(d); setSync('sincronizado'); setSyncErr(''); }
        catch (e) { setSync('offline'); setSyncErr(errorText(e)); }
    };
    const loadCloud = async () => {
        setSync('carregando');
        try {
            const cloud = await pullCloud();
            const local = loadDb();
            if (cloud && (cloud.updatedAt || 0) >= (local.updatedAt || 0)) {
                saveDb(cloud); setDbState(cloud); setSync('sincronizado'); setSyncErr('');
            } else {
                await push(local);
            }
        } catch (e) { setSync('offline'); setSyncErr(errorText(e)); }
    };
    useEffect(() => {
        loadCloud();
        return () => { if (timer.current) clearTimeout(timer.current); };
    }, []);

    const setDb = (d0: Db) => {
        const d = { ...d0, updatedAt: Date.now() };
        saveDb(d); setDbState(d);
        pending.current = d;
        setSync('salvando');
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => { if (pending.current) push(pending.current); }, 800);
    };
    const [period, setPeriod] = useState<Period>('365');
    const [customStart, setCustomStart] = useState('');
    const [typeFilter, setTypeFilter] = useState<RecType | 'all'>('all');
    const [kmMin, setKmMin] = useState('');
    const [kmMax, setKmMax] = useState('');
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState<Rec | null>(null);
    const [undo, setUndo] = useState<Rec | null>(null);
    const [vehForm, setVehForm] = useState(false);
    const [vName, setVName] = useState('');
    const [vPlate, setVPlate] = useState('');
    const [vKm, setVKm] = useState('');
    const [tab, setTab] = useState<Tab>('painel');
    const [showPeriod, setShowPeriod] = useState(true);
    const [editingVeh, setEditingVeh] = useState<string | null>(null);
    const [evName, setEvName] = useState('');
    const [evPlate, setEvPlate] = useState('');
    const [evKm, setEvKm] = useState('');
    const [vehDel, setVehDel] = useState<string | null>(null);

    const vehicle = db.vehicles.find((v) => v.id === db.activeVehicleId) || db.vehicles[0];
    const vRecs = useMemo(() => db.records.filter((r) => r.vehicleId === vehicle?.id), [db, vehicle]);
    const currentKm = Math.max(vehicle?.initialKm || 0, ...vRecs.map((r) => r.km));
    const start = periodStart(period, customStart);
    const inPeriod = vRecs.filter((r) => r.date >= start);
    const filtered = inPeriod.filter(
        (r) =>
            (typeFilter === 'all' || r.type === typeFilter) &&
            (!kmMin || r.km >= Number(kmMin)) &&
            (!kmMax || r.km <= Number(kmMax)),
    );

    const saveRec = (r: Rec) => {
        const exists = db.records.some((x) => x.id === r.id);
        setDb({ ...db, records: exists ? db.records.map((x) => (x.id === r.id ? r : x)) : [...db.records, r] });
        setFormOpen(false);
        setEditing(null);
    };
    const delRec = (r: Rec) => {
        setDb({ ...db, records: db.records.filter((x) => x.id !== r.id) });
        setUndo(r);
    };
    const addVehicle = () => {
        if (!vName.trim()) return;
        const v: Vehicle = { id: uid(), name: vName.trim(), plate: vPlate.trim(), initialKm: Number(vKm) || 0 };
        setDb({ ...db, vehicles: [...db.vehicles, v], activeVehicleId: v.id });
        setVehForm(false); setVName(''); setVPlate(''); setVKm('');
    };
    const editVehicle = (v: Vehicle, name: string, plate: string, km: number) => {
        setDb({ ...db, vehicles: db.vehicles.map((x) => (x.id === v.id ? { ...x, name, plate, initialKm: km } : x)) });
    };
    const delVehicle = (v: Vehicle) => {
        if (db.vehicles.length <= 1) return;
        const remaining = db.vehicles.filter((x) => x.id !== v.id);
        setDb({
            ...db,
            vehicles: remaining,
            records: db.records.filter((r) => r.vehicleId !== v.id),
            activeVehicleId: v.id === db.activeVehicleId ? remaining[0].id : db.activeVehicleId,
        });
    };
    const exportCsv = async () => {
        const head = 'data;tipo;km;valor;litros;descricao\n';
        const rows = filtered
            .map((r) => [r.date, TYPE_LABEL[r.type], r.km, r.value.toFixed(2).replace('.', ','), r.liters ?? '', `"${r.description.replace(/"/g, "'")}"`].join(';'))
            .join('\n');
        try { await downloadFile(`registros-${vehicle?.plate || 'moto'}.csv`, new Blob([head + rows], { type: 'text/csv' })); } catch { /* cancelled */ }
    };

    const periods: [Period, string][] = [['30', '30 dias'], ['90', '90 dias'], ['365', '12 meses'], ['all', 'Tudo'], ['custom', 'Desde…']];

    const chip = (on: boolean): React.CSSProperties => ({ ...btn(), height: 34, flexShrink: 0, borderRadius: 17, background: on ? C.ink : C.paper, color: on ? C.inkOn : C.ink, borderColor: on ? C.ink : C.line });
    const closeForm = () => { setFormOpen(false); setEditing(null); };

    const overlay = (formOpen || editing) && vehicle ? (
        <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 12px', borderBottom: `1px solid ${C.line}`, position: 'sticky', top: 0, background: C.bg, zIndex: 1 }}>
                <button onClick={closeForm} aria-label="Fechar" style={{ width: 40, height: 40, border: 'none', background: 'none', cursor: 'pointer', color: C.ink }}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6 6 18M6 6l12 12" /></svg>
                </button>
                <h2 style={{ fontSize: 18, margin: 0 }}>{editing ? 'Editar registro' : 'Novo registro'}</h2>
            </div>
            <div style={{ padding: 12 }}>
                <RecordForm key={editing?.id || 'new'} vehicleId={vehicle.id} lastKm={currentKm} editing={editing} onSave={saveRec} onCancel={closeForm} />
            </div>
        </div>
    ) : null;

    const undoBar = undo && (
        <div role="status" style={{ position: 'fixed', bottom: 146, left: '50%', transform: 'translateX(-50%)', width: 'calc(100% - 32px)', maxWidth: 398, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, background: C.ink, color: C.inkOn, padding: '8px 12px', borderRadius: 8, fontSize: 14, zIndex: 7, boxSizing: 'border-box' }}>
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Excluído: {undo.description}</span>
            <button style={{ ...btn(), height: 30 }} onClick={() => { setDb({ ...db, records: [...db.records, undo] }); setUndo(null); }}>Desfazer</button>
        </div>
    );

    const periodChips = (
        <>
            <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 12 }}>
                <button onClick={() => setShowPeriod((s) => !s)} style={{ border: 'none', background: 'none', color: C.accent, fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>
                    {showPeriod ? 'Ocultar período' : 'Mostrar período'}
                </button>
            </div>
            {showPeriod && (
                <div style={{ display: 'flex', gap: 6, overflowX: 'auto', padding: '4px 0 12px', margin: '0 -16px', paddingLeft: 16, paddingRight: 16 }} aria-label="Período">
                    {periods.map(([p, l]) => (
                        <button key={p} onClick={() => setPeriod(p)} aria-pressed={period === p} style={chip(period === p)}>{l}</button>
                    ))}
                </div>
            )}
        </>
    );

    return (
        <MobileShell
            title={tab === 'painel' ? (vehicle?.name || 'Diário da Moto') : tab === 'historico' ? 'Histórico' : 'Veículos'}
            subtitle={vehicle ? `${vehicle.plate ? vehicle.plate + ' · ' : ''}${currentKm.toLocaleString('pt-BR')} km` : 'Cadastre seu veículo'}
            tab={tab}
            onTab={(t) => { setTab(t); window.scrollTo({ top: 0 }); }}
            onAdd={vehicle && tab !== 'veiculos' ? () => { setEditing(null); setFormOpen(true); } : undefined}
            overlay={overlay}
        >
            <div role="status" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, fontSize: 12, color: sync === 'offline' ? C.danger : C.muted, padding: '8px 0 0' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.5 19a4.5 4.5 0 1 0-1.4-8.8A6 6 0 0 0 4.5 12 3.5 3.5 0 0 0 6 19z" />{sync === 'offline' && <path d="M4 4l16 16" />}</svg>
                    {sync === 'carregando' ? 'Carregando…' : sync === 'salvando' ? 'Salvando…' : sync === 'sincronizado' ? 'Salvo neste aparelho' : `Salvo só neste aparelho (${syncErr})`}
                </span>
                {sync === 'offline' && <button onClick={loadCloud} style={{ border: 'none', background: 'none', color: C.accent, fontWeight: 700, fontSize: 12, cursor: 'pointer' }}>Tentar de novo</button>}
                
            </div>
            {tab === 'painel' && (
                <>
                    {periodChips}
                    {period === 'custom' && (
                        <div style={{ paddingBottom: 12 }}><Field label="Data inicial"><input type="date" style={input} value={customStart} onChange={(e) => setCustomStart(e.target.value)} /></Field></div>
                    )}
                    <Dashboard all={vRecs} inPeriod={inPeriod} currentKm={currentKm} beforeByType={
                    <Section>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <H2>Últimos registros</H2>
                            <button onClick={() => setTab('historico')} style={{ border: 'none', background: 'none', color: C.accent, fontWeight: 700, fontSize: 14, cursor: 'pointer', marginBottom: 12 }}>Ver todos</button>
                        </div>
                        <History records={[...inPeriod].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3)} onEdit={setEditing} onDelete={delRec} />
                    </Section>
                    } />
                </>
            )}

            {tab === 'historico' && (
                <>
                    {periodChips}
                    <div style={{ display: 'flex', gap: 6, overflowX: 'auto', margin: '0 -16px', padding: '0 16px 12px' }} aria-label="Tipo">
                        <button style={chip(typeFilter === 'all')} onClick={() => setTypeFilter('all')}>Todos</button>
                        {(Object.keys(TYPE_LABEL) as RecType[]).map((t) => (
                            <button key={t} style={chip(typeFilter === t)} onClick={() => setTypeFilter(t)}>{TYPE_LABEL[t]}</button>
                        ))}
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
                        <Field label="Km mínimo"><input inputMode="numeric" style={input} value={kmMin} onChange={(e) => setKmMin(e.target.value)} /></Field>
                        <Field label="Km máximo"><input inputMode="numeric" style={input} value={kmMax} onChange={(e) => setKmMax(e.target.value)} /></Field>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, fontSize: 14, color: C.muted }}>
                        <span>{filtered.length} registros · {filtered.reduce((s, r) => s + r.value, 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                        <button style={{ ...btn(), height: 34 }} onClick={exportCsv}>Exportar CSV</button>
                    </div>
                    <History records={filtered} onEdit={setEditing} onDelete={delRec} />
                </>
            )}

            {tab === 'veiculos' && (
                <div style={{ paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {db.vehicles.map((v) => {
                        const on = v.id === vehicle?.id;
                        const n = db.records.filter((r) => r.vehicleId === v.id).length;
                        return (
                            editingVeh === v.id ? (
                                <div key={v.id} style={{ background: C.paper, border: `1px solid ${C.line}`, borderRadius: 10, padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
                                    <Field label="Modelo"><input style={input} value={evName} onChange={(e) => setEvName(e.target.value)} /></Field>
                                    <Field label="Placa"><input style={input} value={evPlate} onChange={(e) => setEvPlate(e.target.value)} /></Field>
                                    <Field label="Km inicial"><input inputMode="numeric" style={input} value={evKm} onChange={(e) => setEvKm(e.target.value)} /></Field>
                                    <div style={{ display: 'flex', gap: 8 }}>
                                        <button style={{ ...btn(true), flex: 1 }} onClick={() => { editVehicle(v, evName.trim() || v.name, evPlate.trim(), Number(evKm) || 0); setEditingVeh(null); }}>Salvar</button>
                                        <button style={btn()} onClick={() => setEditingVeh(null)}>Cancelar</button>
                                    </div>
                                </div>
                            ) : (
                                <div key={v.id}
                                    style={{ display: 'flex', alignItems: 'center', gap: 8, background: C.paper, border: `${on ? 2 : 1}px solid ${on ? C.accent : C.line}`, borderRadius: 10, padding: '12px 14px' }}>
                                    <button onClick={() => { setDb({ ...db, activeVehicleId: v.id }); setTab('painel'); }}
                                        style={{ flex: 1, minWidth: 0, textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', color: C.ink, padding: 0 }}>
                                        <div style={{ fontWeight: 700, fontSize: 16 }}>{v.name}</div>
                                        <div style={{ fontSize: 13, color: C.muted }}>{v.plate || 'Sem placa'} · {n} registros{on ? ' · em uso' : ''}</div>
                                    </button>
                                    <button onClick={() => { setEditingVeh(v.id); setEvName(v.name); setEvPlate(v.plate); setEvKm(String(v.initialKm)); }} style={iconBtn} aria-label="Editar veículo" title="Editar">
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
                                    </button>
                                    <button onClick={() => { if (db.vehicles.length <= 1) return; if (vehDel === v.id) { delVehicle(v); setVehDel(null); } else { setVehDel(v.id); } }}
                                        disabled={db.vehicles.length <= 1} style={{ ...iconBtn, opacity: db.vehicles.length <= 1 ? 0.4 : 1, borderColor: vehDel === v.id ? C.danger : C.line, color: vehDel === v.id ? C.danger : C.ink }}
                                        aria-label="Excluir veículo" title={db.vehicles.length <= 1 ? 'Mantenha ao menos um veículo' : vehDel === v.id ? 'Confirmar exclusão' : 'Excluir'}>
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18" /><path d="M8 6V4h8v2" /><path d="M19 6l-1 14H6L5 6" /></svg>
                                    </button>
                                </div>
                            )
                        );
                    })}
                    {vehForm ? (
                        <div style={{ background: C.paper, border: `1px solid ${C.line}`, borderRadius: 10, padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
                            <Field label="Modelo"><input style={input} value={vName} onChange={(e) => setVName(e.target.value)} /></Field>
                            <Field label="Placa"><input style={input} value={vPlate} onChange={(e) => setVPlate(e.target.value)} /></Field>
                            <Field label="Km inicial"><input inputMode="numeric" style={input} value={vKm} onChange={(e) => setVKm(e.target.value)} /></Field>
                            <div style={{ display: 'flex', gap: 8 }}>
                                <button style={{ ...btn(true), flex: 1 }} onClick={addVehicle}>Salvar veículo</button>
                                <button style={btn()} onClick={() => setVehForm(false)}>Cancelar</button>
                            </div>
                        </div>
                    ) : (
                        <button style={{ ...btn(), height: 44 }} onClick={() => setVehForm(true)}>Adicionar veículo</button>
                    )}
                </div>
            )}
            {undoBar}
        </MobileShell>
    );
};

export default App;
