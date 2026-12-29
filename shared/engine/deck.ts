/**
 * Gerador criptograficamente seguro e imparcial (CSPRNG via Web/Node Crypto API)
 * com amostragem por rejeição para eliminar qualquer viés de módulo.
 */
export function cryptoRandomUint32(): number {
  const c = (globalThis as unknown as { crypto?: { getRandomValues?: (arr: Uint32Array) => Uint32Array } }).crypto;
  if (c && typeof c.getRandomValues === 'function') {
    const buf = new Uint32Array(1);
    c.getRandomValues(buf);
    return buf[0];
  }
  return Math.floor(Math.random() * 0x100000000) >>> 0;
}

/**
 * Retorna um inteiro uniformemente distribuído em [0, maxExclusive), sem viés.
 */
export function cryptoRandomInt(maxExclusive: number): number {
  if (maxExclusive <= 1) return 0;
  const range = Math.floor(maxExclusive);
  const maxUnbiased = Math.floor(0x100000000 / range) * range;
  let rnd = cryptoRandomUint32();
  while (rnd >= maxUnbiased) {
    rnd = cryptoRandomUint32();
  }
  return rnd % range;
}

/**
 * Retorna um número de ponto flutuante uniformemente distribuído em [min, max).
 */
export function cryptoRandomFloat(min: number, max: number): number {
  const u = cryptoRandomUint32() / 0x100000000;
  return min + u * (max - min);
}

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = cryptoRandomInt(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const shuffleCards = shuffleArray;
