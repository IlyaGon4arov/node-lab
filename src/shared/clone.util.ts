export function clone<T extends object>(data: T): T {
  return { ...data };
}
