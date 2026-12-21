import products from "./products.json";
export function line({ id, v, f, q }) {
  if (![id, v, f, q].every(Number.isSafeInteger) || q < 1 || q > 99)
    throw Error();
  const p = products[id],
    variant = p.variants[v];
  if (p.flavors.length ? !p.flavors[f] : f !== 0) throw Error();
  return {
    title: [p.name, variant.label, p.flavors[f]?.value]
      .filter(Boolean)
      .join(" · "),
    amount: Math.round(Number(variant.price) * 100) * q,
  };
}
export const money = (n) => (n / 100).toFixed(2) + " сом";
