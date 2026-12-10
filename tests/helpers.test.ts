import { describe, expect, it } from 'vitest';
import { formatBytes, pageRange, parseIsoDate, passwordScore, textToValue, toIsoDate, toCsv, valueToText } from '../src';

describe('pageRange', () => {
  it('mostra todas as páginas quando são poucas', () => {
    expect(pageRange(2, 4)).toEqual([1, 2, 3, 4]);
  });
  it('põe reticências dos dois lados no meio', () => {
    expect(pageRange(10, 20)).toEqual([1, 'gap', 9, 10, 11, 'gap', 20]);
  });
  it('uma página só', () => {
    expect(pageRange(1, 1)).toEqual([1]);
  });
});

describe('datas', () => {
  it('ida e volta entre ISO e Date', () => {
    expect(toIsoDate(parseIsoDate('2024-02-29')!)).toBe('2024-02-29');
  });
  it('rejeita data que não existe', () => {
    expect(parseIsoDate('2023-02-29')).toBeNull();
    expect(parseIsoDate('2024-13-01')).toBeNull();
  });
  it('converte texto brasileiro', () => {
    expect(textToValue('date', '31/12/2024')).toBe('2024-12-31');
    expect(textToValue('date', '31/02/2024')).toBeNull();
    expect(valueToText('date', '2024-12-31').text).toBe('31/12/2024');
  });
});

describe('formatos', () => {
  it('formatBytes', () => {
    expect(formatBytes(500)).toBe('500 B');
    expect(formatBytes(1536)).toBe('1,5 KB');
    expect(formatBytes(5 * 1024 * 1024)).toBe('5,0 MB');
  });
  it('passwordScore', () => {
    expect(passwordScore('')).toBe(0);
    expect(passwordScore('abc')).toBe(1);
    expect(passwordScore('Abcdefg1!')).toBe(4);
  });
  it('toCsv escapa ponto e vírgula e aspas', () => {
    const csv = toCsv([{ nome: 'Arroz; tipo 1', obs: 'diz "sim"' }], [
      { key: 'nome', header: 'Nome' }, { key: 'obs', header: 'Obs' },
    ]);
    expect(csv.replace(/^﻿/, '').split('\r\n')).toEqual(['Nome;Obs', '"Arroz; tipo 1";"diz ""sim"""']);
  });
});
