export interface Context7StackedRegistry<Value> {
  get(id?: string): Value | undefined;
  register(id: string, value: Value): void;
  unregister(id: string, value: Value): void;
}

/** Keep duplicate widget ids deterministic while mounted instances come and go. */
export function createContext7StackedRegistry<Value>(onChange?: () => void): Context7StackedRegistry<Value> {
  const stacks = new Map<string, Value[]>();

  return {
    get(id = 'default') {
      const stack = stacks.get(id);
      const registered = stack?.[stack.length - 1];
      if (registered || id !== 'default') return registered;

      for (const fallbackStack of stacks.values()) {
        const fallback = fallbackStack[fallbackStack.length - 1];
        if (fallback) return fallback;
      }
      return undefined;
    },
    register(id, value) {
      const stack = stacks.get(id) ?? [];
      if (stack.includes(value)) return;
      stack.push(value);
      stacks.set(id, stack);
      onChange?.();
    },
    unregister(id, value) {
      const stack = stacks.get(id);
      const index = stack?.indexOf(value) ?? -1;
      if (!stack || index < 0) return;
      stack.splice(index, 1);
      if (stack.length === 0) stacks.delete(id);
      onChange?.();
    }
  };
}
