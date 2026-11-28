// Versão independente (fora do AWS Quick): os dados ficam salvos no navegador (localStorage).
// Para sincronizar entre aparelhos, troque pullCloud/pushCloud por um backend (ex.: Firebase, Supabase).
import { Db } from './data';

export type SyncState = 'carregando' | 'sincronizado' | 'salvando' | 'offline';

export const pullCloud = async (): Promise<Db | null> => null;

export const pushCloud = async (_db: Db): Promise<void> => {
    /* sem nuvem: os dados já foram salvos no navegador por saveDb */
};

export const errorText = (_e: unknown) => 'sem nuvem configurada';
