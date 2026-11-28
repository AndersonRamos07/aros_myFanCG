import React, { useState } from 'react';
import { Rec, RecType, TYPE_LABEL, today, uid } from './data';
import { C, Field, btn, input } from './ui';

interface Props {
    vehicleId: string;
    lastKm: number;
    editing: Rec | null;
    onSave: (r: Rec) => void;
    onCancel: () => void;
}

export const RecordForm = ({ vehicleId, lastKm, editing, onSave, onCancel }: Props) => {
    const [type, setType] = useState<RecType>(editing?.type || 'combustivel');
    const [date, setDate] = useState(editing?.date || today());
    const [km, setKm] = useState(editing ? String(editing.km) : '');
    const [value, setValue] = useState(editing ? String(editing.value) : '');
    const [liters, setLiters] = useState(editing?.liters ? String(editing.liters) : '');
    const [description, setDescription] = useState(editing?.description || '');
    const [nextKm, setNextKm] = useState(editing?.nextKm ? String(editing.nextKm) : '');
    const [nextDate, setNextDate] = useState(editing?.nextDate || '');
    const [error, setError] = useState('');

    const num = (s: string) => Number(s.replace(',', '.'));

    const submit = () => {
        const k = num(km);
        const v = num(value);
        if (!date) return setError('Informe a data.');
        if (!km || isNaN(k) || k < 0) return setError('Informe a quilometragem do registro.');
        if (!value || isNaN(v) || v < 0) return setError('Informe o valor gasto.');
        if (type === 'combustivel' && liters && isNaN(num(liters))) return setError('Litros inválidos.');
        const rec: Rec = {
            id: editing?.id || uid(),
            vehicleId,
            type,
            date,
            km: k,
            value: v,
            description: description.trim() || TYPE_LABEL[type],
        };
        if (type === 'combustivel' && liters) rec.liters = num(liters);
        if (type === 'oleo' || type === 'manutencao') {
            if (nextKm && !isNaN(num(nextKm))) rec.nextKm = num(nextKm);
            if (nextDate) rec.nextDate = nextDate;
        }
        onSave(rec);
    };

    const pricePerLiter = type === 'combustivel' && num(liters) > 0 && num(value) > 0 ? num(value) / num(liters) : null;

    return (
        <div style={{ background: C.paper, border: `1px solid ${C.line}`, borderRadius: 10, padding: 16 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }} role="radiogroup" aria-label="Tipo de registro">
                {(Object.keys(TYPE_LABEL) as RecType[]).map((t) => (
                    <button
                        key={t}
                        role="radio"
                        aria-checked={type === t}
                        onClick={() => setType(t)}
                        style={{
                            ...btn(type === t),
                            height: 34,
                            fontWeight: type === t ? 700 : 500,
                            background: type === t ? C.ink : C.paper,
                            color: type === t ? C.inkOn : C.ink,
                            borderColor: type === t ? C.ink : C.line,
                        }}
                    >
                        {TYPE_LABEL[t]}
                    </button>
                ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12 }}>
                <Field label="Data">
                    <input type="date" style={input} value={date} onChange={(e) => setDate(e.target.value)} />
                </Field>
                <Field label={`Km no registro (último: ${lastKm.toLocaleString('pt-BR')})`}>
                    <input inputMode="numeric" style={input} value={km} onChange={(e) => setKm(e.target.value)} />
                </Field>
                <Field label="Valor (R$)">
                    <input inputMode="decimal" style={input} value={value} onChange={(e) => setValue(e.target.value)} />
                </Field>
                {type === 'combustivel' && (
                    <Field label="Litros">
                        <input inputMode="decimal" style={input} value={liters} onChange={(e) => setLiters(e.target.value)} />
                    </Field>
                )}
                {(type === 'oleo' || type === 'manutencao') && (
                    <>
                        <Field label="Próxima em (km)">
                            <input inputMode="numeric" style={input} value={nextKm} onChange={(e) => setNextKm(e.target.value)} />
                        </Field>
                        <Field label="Ou até a data">
                            <input type="date" style={input} value={nextDate} onChange={(e) => setNextDate(e.target.value)} />
                        </Field>
                    </>
                )}
            </div>
            <div style={{ marginTop: 12 }}>
                <Field label="Descrição">
                    <input style={input} value={description} onChange={(e) => setDescription(e.target.value)} />
                </Field>
            </div>
            {pricePerLiter && (
                <p style={{ fontSize: 13, color: C.muted, margin: '10px 0 0' }}>
                    Preço por litro: {pricePerLiter.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </p>
            )}
            {error && (
                <p role="alert" style={{ color: C.danger, background: C.dangerBg, padding: '8px 10px', borderRadius: 6, fontSize: 14, margin: '12px 0 0' }}>
                    {error}
                </p>
            )}
            <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
                <button style={btn(true)} onClick={submit}>
                    {editing ? 'Salvar alterações' : 'Adicionar registro'}
                </button>
                <button style={btn()} onClick={onCancel}>
                    Cancelar
                </button>
            </div>
        </div>
    );
};
