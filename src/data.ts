export type RecType = 'manutencao' | 'peca' | 'oleo' | 'combustivel';

export interface Vehicle {
    id: string;
    name: string;
    plate: string;
    initialKm: number;
}

export interface Rec {
    id: string;
    vehicleId: string;
    type: RecType;
    date: string; // YYYY-MM-DD
    km: number;
    value: number;
    description: string;
    liters?: number;
    nextKm?: number;
    nextDate?: string;
}

export interface Db {
    vehicles: Vehicle[];
    records: Rec[];
    activeVehicleId: string;
    updatedAt?: number;
}

export const TYPE_LABEL: Record<RecType, string> = {
    manutencao: 'Manutenção',
    peca: 'Compra de peça',
    oleo: 'Troca de óleo',
    combustivel: 'Abastecimento',
};

export const TYPE_COLOR: Record<RecType, string> = {
    manutencao: '#5BA4E6',
    peca: '#B98AE0',
    oleo: '#FF8A3D',
    combustivel: '#4CC9A8',
};

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

const KEY = 'diario-moto-v1';
let memory: Db | null = null;

const seed = (): Db => {
    const v: Vehicle = { id: 'v1', name: 'Honda CG 160 Titan', plate: 'RTX-4B21', initialKm: 12000 };
    const r = (type: RecType, date: string, km: number, value: number, description: string, extra: Partial<Rec> = {}): Rec => ({
        id: uid(), vehicleId: 'v1', type, date, km, value, description, ...extra,
    });
    return {
        activeVehicleId: 'v1',
        vehicles: [v],
        records: [
            r('combustivel', '2026-06-04', 12180, 52.4, 'Gasolina comum', { liters: 8.7 }),
            r('oleo', '2026-06-20', 12450, 68, 'Óleo 10W30 semissintético 1L', { nextKm: 13450, nextDate: '2026-12-20' }),
            r('combustivel', '2026-06-28', 12520, 55.1, 'Gasolina comum', { liters: 9.1 }),
            r('combustivel', '2026-07-19', 12890, 54.3, 'Gasolina comum', { liters: 8.9 }),
            r('peca', '2026-08-02', 13010, 189.9, 'Kit relação (coroa, pinhão e corrente)'),
            r('manutencao', '2026-08-02', 13010, 80, 'Mão de obra troca da relação'),
            r('combustivel', '2026-08-15', 13270, 57.6, 'Gasolina aditivada', { liters: 9.0 }),
            r('combustivel', '2026-09-08', 13640, 53.9, 'Gasolina comum', { liters: 8.6 }),
            r('oleo', '2026-09-22', 13480, 72, 'Óleo 10W30 + filtro', { nextKm: 14480, nextDate: '2027-03-22' }),
            r('combustivel', '2026-10-03', 13990, 56.2, 'Gasolina comum', { liters: 8.8 }),
            r('peca', '2026-10-17', 14120, 145, 'Pastilhas de freio dianteiras'),
            r('manutencao', '2026-10-17', 14120, 60, 'Revisão de freios e regulagem'),
            r('combustivel', '2026-11-01', 14360, 55.8, 'Gasolina comum', { liters: 8.7 }),
            r('combustivel', '2026-11-21', 14710, 57.0, 'Gasolina comum', { liters: 8.9 }),
        ],
    };
};

export const loadDb = (): Db => {
    if (memory) return memory;
    try {
        const raw = window.localStorage.getItem(KEY);
        if (raw) {
            memory = JSON.parse(raw) as Db;
            return memory;
        }
    } catch {
        /* storage unavailable */
    }
    memory = seed();
    return memory;
};

export const saveDb = (db: Db) => {
    memory = db;
    try {
        window.localStorage.setItem(KEY, JSON.stringify(db));
    } catch {
        /* storage unavailable: keep in memory */
    }
};

export const brl = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const kmf = (n: number) => `${Math.round(n).toLocaleString('pt-BR')} km`;
export const datef = (d: string) => {
    const [y, m, dd] = d.split('-');
    return `${dd}/${m}/${y}`;
};
export const today = () => new Date().toISOString().slice(0, 10);

export type Period = '30' | '90' | '365' | 'all' | 'custom';

export const periodStart = (p: Period, custom: string): string => {
    if (p === 'all') return '0000-01-01';
    if (p === 'custom') return custom || '0000-01-01';
    const d = new Date();
    d.setDate(d.getDate() - Number(p));
    return d.toISOString().slice(0, 10);
};

/** Average km/l from consecutive fuel records ordered by km. */
export const consumption = (recs: Rec[]): number | null => {
    const f = recs.filter((r) => r.type === 'combustivel' && r.liters && r.liters > 0).sort((a, b) => a.km - b.km);
    if (f.length < 2) return null;
    const dist = f[f.length - 1].km - f[0].km;
    const liters = f.slice(1).reduce((s, r) => s + (r.liters || 0), 0);
    if (dist <= 0 || liters <= 0) return null;
    return dist / liters;
};
