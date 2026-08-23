export function availableStock(onHand: number, reserved: number): number {
  if (onHand < 0 || reserved < 0 || reserved > onHand) {
    throw new Error("Invalid inventory balance");
  }
  return onHand - reserved;
}

export function assertCanReserve(
  onHand: number,
  reserved: number,
  requested: number,
): void {
  if (requested <= 0) throw new Error("Requested quantity must be positive");

  const available = availableStock(onHand, reserved);
  if (requested > available) {
    throw new Error(`Insufficient stock. Available: ${available}`);
  }
}
