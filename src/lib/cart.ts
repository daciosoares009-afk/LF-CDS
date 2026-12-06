export const CART_KEY = "lf-cds:cart:v1";
export const MAX_CART_ITEMS = 20;
export function parseCart(raw: string | null): string[] {
  try {
    const value: unknown = JSON.parse(raw || "[]");
    if (!Array.isArray(value)) return [];
    return [
      ...new Set(
        value.filter(
          (id): id is string =>
            typeof id === "string" &&
            /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(
              id,
            ),
        ),
      ),
    ].slice(0, MAX_CART_ITEMS);
  } catch {
    return [];
  }
}
