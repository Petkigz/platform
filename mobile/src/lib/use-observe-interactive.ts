import { useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import { useObserve } from 'expo-observe';

/** Mark a route interactive once its own initial content is ready and it is focused. */
export function useObserveInteractive(ready: boolean): void {
  const { markInteractive } = useObserve();

  useFocusEffect(useCallback(() => {
    if (ready) markInteractive();
  }, [markInteractive, ready]));
}
