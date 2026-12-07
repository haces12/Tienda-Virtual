const currency = new Intl.NumberFormat('es-US', { style: 'currency', currency: 'USD' });

export const money = (n: number) => currency.format(n);

export const plural = (n: number, one: string, many: string) => (n === 1 ? `1 ${one}` : `${n} ${many}`);

// Curvas compartidas por todas las animaciones de la tienda
export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const EASE_DRAWER = [0.32, 0.72, 0, 1] as const;
export const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const;
