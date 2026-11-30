import { amountOf } from '@/lib/sponsorship-outcome';
import { Ending } from '@/app/_shared/ending';

/**
 * A line that ends in an amount of money: the words up to the gap, then the
 * amount as a currency code and a number (`UGX 50000`, `USD 19.99`), read
 * left to right in a page of either direction.
 *
 * An amount that cannot be written correctly is said to be unread, in the
 * reader's words. Until 2026-11-30 the two money pages under `/teach` printed
 * whatever arrived beside its currency.
 */
export function Amount({ words, minor, currency, unread }: { words: string; minor: string; currency: string; unread: string }) {
  const amount = amountOf(minor, currency);
  return amount ? <Ending words={words} gap="amount" value={amount} ltr /> : <Ending words={words} gap="amount" value={unread} />;
}

/** The amount alone, or `null` when it cannot be written. */
export function amountText(minor: string, currency: string): string | null {
  return amountOf(minor, currency);
}
