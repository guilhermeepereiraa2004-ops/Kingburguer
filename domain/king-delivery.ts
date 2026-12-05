/** Salão-only items remain registered, but cannot enter delivery orders. */
export function isKingDeliveryProduct(product: { id: string; category: string }): boolean {
  return product.category !== 'Drinks' && product.id !== 'taca-vinho';
}

export function kingDeliveryProducts<T extends { id: string; category: string }>(products: readonly T[]): T[] {
  return products.filter(isKingDeliveryProduct);
}
