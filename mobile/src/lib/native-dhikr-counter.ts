export const MAX_NATIVE_DHIKR_COUNT = 999_999;

export type NativeDhikrCounterState = {
  count: number;
  confirmingReset: boolean;
};

export type NativeDhikrCounterAction =
  | 'increase'
  | 'decrease'
  | 'ask-reset'
  | 'cancel-reset'
  | 'confirm-reset'
  | 'clear';

export const initialNativeDhikrCounterState: NativeDhikrCounterState = {
  count: 0,
  confirmingReset: false,
};

/** Keep a private count in screen memory only; never persist or sync it. */
export function nativeDhikrCounter(
  state: NativeDhikrCounterState,
  action: NativeDhikrCounterAction,
): NativeDhikrCounterState {
  switch (action) {
    case 'increase':
      return state.confirmingReset
        ? state
        : { ...state, count: Math.min(MAX_NATIVE_DHIKR_COUNT, state.count + 1) };
    case 'decrease':
      return state.confirmingReset
        ? state
        : { ...state, count: Math.max(0, state.count - 1) };
    case 'ask-reset':
      return state.count > 0 ? { ...state, confirmingReset: true } : state;
    case 'cancel-reset':
      return { ...state, confirmingReset: false };
    case 'confirm-reset':
      return state.confirmingReset ? initialNativeDhikrCounterState : state;
    case 'clear':
      return initialNativeDhikrCounterState;
  }
}
