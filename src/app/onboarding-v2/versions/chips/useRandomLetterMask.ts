import { useCallback, useEffect, useRef, useState } from "react";
import { maskAll } from "../lib/scramble";

export const LETTER_MASK_INTERVAL_MS = 50;
export const PROTECTED_REMASK_INTERVAL_MS = 20;

function isMaskable(ch: string): boolean {
  return /[a-zA-Z]/.test(ch);
}

function buildDisplay(label: string, masked: ReadonlySet<number>): string {
  return [...label].map((ch, i) => (isMaskable(ch) && masked.has(i) ? "*" : ch)).join("");
}

function emptyMaskState(items: readonly { id: string; label: string }[]): Record<string, Set<number>> {
  return Object.fromEntries(items.map((item) => [item.id, new Set<number>()]));
}

function maskAllIndices(label: string, into: Set<number>): void {
  [...label].forEach((ch, i) => {
    if (isMaskable(ch)) into.add(i);
  });
}

/** Each chip masks one random letter every `intervalMs` — all chips step in parallel. */
export function useRandomLetterMask(
  items: readonly { id: string; label: string }[],
  {
    masking = false,
    fullyMasked = false,
    reset = false,
    intervalMs = LETTER_MASK_INTERVAL_MS,
  }: {
    masking?: boolean;
    fullyMasked?: boolean;
    reset?: boolean;
    intervalMs?: number;
  } = {},
): Record<string, string> {
  const itemsRef = useRef(items);
  itemsRef.current = items;

  const maskedRef = useRef<Record<string, Set<number>>>(emptyMaskState(items));
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [tick, setTick] = useState(0);
  const bump = useCallback(() => setTick((n) => n + 1), []);

  // Clear mask when back on the unprotected screen.
  useEffect(() => {
    if (!reset) return;
    maskedRef.current = emptyMaskState(itemsRef.current);
    bump();
  }, [reset, bump]);

  // Snap to fully masked for the connected state (fill any letters still visible).
  useEffect(() => {
    if (!fullyMasked) return;
    for (const item of itemsRef.current) {
      const set = maskedRef.current[item.id] ?? new Set<number>();
      maskAllIndices(item.label, set);
      maskedRef.current[item.id] = set;
    }
    bump();
  }, [fullyMasked, bump]);

  // Progressive random letter masking during connecting.
  useEffect(() => {
    if (!masking) {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    const scheduleNext = () => {
      timerRef.current = setTimeout(() => {
        let maskedThisTick = false;

        for (const item of itemsRef.current) {
          const masked = maskedRef.current[item.id] ?? new Set<number>();
          const candidates: number[] = [];
          [...item.label].forEach((ch, index) => {
            if (isMaskable(ch) && !masked.has(index)) candidates.push(index);
          });

          if (candidates.length === 0) continue;

          const pick = candidates[Math.floor(Math.random() * candidates.length)]!;
          const set = new Set(masked);
          set.add(pick);
          maskedRef.current[item.id] = set;
          maskedThisTick = true;
        }

        if (!maskedThisTick) {
          timerRef.current = null;
          return;
        }

        bump();

        const hasRemaining = itemsRef.current.some((item) => {
          const masked = maskedRef.current[item.id] ?? new Set<number>();
          return [...item.label].some((ch, i) => isMaskable(ch) && !masked.has(i));
        });

        if (hasRemaining) scheduleNext();
        else timerRef.current = null;
      }, intervalMs);
    };

    scheduleNext();

    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [masking, intervalMs, bump]);

  void tick;

  const labels: Record<string, string> = {};
  for (const item of items) {
    if (fullyMasked) {
      labels[item.id] = maskAll(item.label);
      continue;
    }
    if (reset && !masking) {
      labels[item.id] = item.label;
      continue;
    }
    labels[item.id] = buildDisplay(item.label, maskedRef.current[item.id] ?? new Set());
  }
  return labels;
}

function initialFullyMaskedState(items: readonly { id: string; label: string }[]): Record<string, Set<number>> {
  const state = emptyMaskState(items);
  for (const item of items) {
    maskAllIndices(item.label, state[item.id]!);
  }
  return state;
}

/** Protected state — chips start fully masked; hover reveals label instantly, leave re-masks at 20ms steps. */
export function useProtectedChipHoverMask(
  items: readonly { id: string; label: string }[],
): {
  labels: Record<string, string>;
  onChipEnter: (id: string) => void;
  onChipLeave: (id: string) => void;
} {
  const itemsRef = useRef(items);
  itemsRef.current = items;

  const maskedRef = useRef<Record<string, Set<number>>>(initialFullyMaskedState(items));
  const timersRef = useRef<Partial<Record<string, ReturnType<typeof setTimeout>>>>({});
  const hoveredRef = useRef<string | null>(null);
  const [tick, setTick] = useState(0);
  const bump = useCallback(() => setTick((n) => n + 1), []);

  const clearChipTimer = useCallback((id: string) => {
    const timer = timersRef.current[id];
    if (timer !== undefined) {
      clearTimeout(timer);
      delete timersRef.current[id];
    }
  }, []);

  const scheduleRemask = useCallback(
    (id: string) => {
      clearChipTimer(id);
      const item = itemsRef.current.find((entry) => entry.id === id);
      if (!item) return;

      const step = () => {
        const masked = maskedRef.current[id] ?? new Set<number>();
        const candidates: number[] = [];
        [...item.label].forEach((ch, index) => {
          if (isMaskable(ch) && !masked.has(index)) candidates.push(index);
        });

        if (candidates.length === 0) {
          clearChipTimer(id);
          bump();
          return;
        }

        const pick = candidates[Math.floor(Math.random() * candidates.length)]!;
        const set = new Set(masked);
        set.add(pick);
        maskedRef.current[id] = set;
        bump();

        timersRef.current[id] = setTimeout(step, PROTECTED_REMASK_INTERVAL_MS);
      };

      timersRef.current[id] = setTimeout(step, PROTECTED_REMASK_INTERVAL_MS);
    },
    [bump, clearChipTimer],
  );

  const onChipEnter = useCallback(
    (id: string) => {
      clearChipTimer(id);
      hoveredRef.current = id;
      maskedRef.current[id] = new Set<number>();
      bump();
    },
    [bump, clearChipTimer],
  );

  const onChipLeave = useCallback(
    (id: string) => {
      if (hoveredRef.current === id) hoveredRef.current = null;
      scheduleRemask(id);
    },
    [scheduleRemask],
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const id of Object.keys(timers)) {
        clearTimeout(timers[id]);
      }
    };
  }, []);

  void tick;

  const labels: Record<string, string> = {};
  for (const item of items) {
    const masked = maskedRef.current[item.id] ?? new Set<number>();
    const isHovered = hoveredRef.current === item.id;
    const allMasked = [...item.label].every((ch, i) => !isMaskable(ch) || masked.has(i));

    if (isHovered || masked.size === 0) {
      labels[item.id] = item.label;
    } else if (allMasked) {
      labels[item.id] = maskAll(item.label);
    } else {
      labels[item.id] = buildDisplay(item.label, masked);
    }
  }

  return { labels, onChipEnter, onChipLeave };
}
