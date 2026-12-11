import { describe, expect, it } from 'vitest';
import { e1rm, filtraEsercizi, puntiDaSerie, riepilogoSessione, valutaAndamento, type PuntoSessione } from './calcoli';

const p = (data: string, valore: number, kg = valore): PuntoSessione => ({
  data, caricoMax: kg, e1rm: valore, volume: 0, ripTotali: valore, serie: 3,
});

describe('e1rm', () => {
  it('formula di Epley', () => expect(e1rm(100, 10)).toBeCloseTo(133.33, 1));
  it('1 ripetizione = carico', () => expect(e1rm(120, 1)).toBe(120));
  it('valori nulli', () => expect(e1rm(0, 10)).toBe(0));
});

describe('riepilogoSessione', () => {
  it('calcola volume, carico massimo e ripetizioni', () => {
    const r = riepilogoSessione('2026-01-01', [
      { kg: 60, ripetizioni: 10 },
      { kg: 70, ripetizioni: 8 },
    ]);
    expect(r.volume).toBe(1160);
    expect(r.caricoMax).toBe(70);
    expect(r.ripTotali).toBe(18);
    expect(r.serie).toBe(2);
  });
});

describe('puntiDaSerie', () => {
  it('raggruppa per sessione e ordina per data', () => {
    const punti = puntiDaSerie([
      { sessioneId: 'b', data: '2026-01-08', kg: 50, ripetizioni: 10 },
      { sessioneId: 'a', data: '2026-01-01', kg: 40, ripetizioni: 10 },
      { sessioneId: 'a', data: '2026-01-01', kg: 45, ripetizioni: 8 },
    ]);
    expect(punti.map((x) => x.data)).toEqual(['2026-01-01', '2026-01-08']);
    expect(punti[0].serie).toBe(2);
  });
});

describe('valutaAndamento', () => {
  it('pochi dati', () => expect(valutaAndamento([p('a', 1)]).stato).toBe('dati-insufficienti'));
  it('progresso', () => {
    const punti = [100, 100, 101, 105, 107, 110].map((v, i) => p(`2026-01-0${i + 1}`, v));
    expect(valutaAndamento(punti).stato).toBe('progresso');
  });
  it('stallo', () => {
    const punti = [100, 101, 100, 100, 101, 100].map((v, i) => p(`2026-01-0${i + 1}`, v));
    expect(valutaAndamento(punti).stato).toBe('stallo');
  });
  it('calo', () => {
    const punti = [110, 110, 110, 100, 98, 97].map((v, i) => p(`2026-01-0${i + 1}`, v));
    expect(valutaAndamento(punti).stato).toBe('calo');
  });
  it('usa il carico max, non l\'1RM stimato', () => {
    // 1RM in crescita (più ripetizioni) ma carico fermo a 100 kg: stallo
    const punti = [100, 101, 103, 106, 109, 112].map((v, i) => p(`2026-01-0${i + 1}`, v, 100));
    expect(valutaAndamento(punti).stato).toBe('stallo');
  });
  it('corpo libero usa le ripetizioni', () => {
    const punti = [20, 20, 20, 25, 26, 27].map((v, i) => p(`2026-01-0${i + 1}`, v, 0));
    const r = valutaAndamento(punti);
    expect(r.corpoLibero).toBe(true);
    expect(r.stato).toBe('progresso');
  });
});

describe('filtraEsercizi', () => {
  const lista = [{ nome: 'Panca piana' }, { nome: 'Military press' }, { nome: 'Alzate laterali' }, { nome: 'Plank in avanti' }];
  it('ignora maiuscole e accenti', () => {
    expect(filtraEsercizi(lista, 'PANCA').map((e) => e.nome)).toEqual(['Panca piana']);
    expect(filtraEsercizi([{ nome: 'Crunch àlto' }], 'alto')).toHaveLength(1);
  });
  it('cerca anche a metà nome', () => expect(filtraEsercizi(lista, 'press')).toHaveLength(1));
  it('testo vuoto restituisce tutto', () => expect(filtraEsercizi(lista, '  ')).toEqual(lista));
  it('nessuna corrispondenza', () => expect(filtraEsercizi(lista, 'stacco')).toEqual([]));
});
