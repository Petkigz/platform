import assert from 'node:assert/strict';
import { test } from 'node:test';

import { formatNativePrice, offeringFromAnswer } from './enrolment-data.ts';

test('offering resolver treats only an explicit no-live-price answer as free', () => {
  assert.deepEqual(
    offeringFromAnswer({ resolved: false, reason: 'no_price', hasLivePrice: false }),
    { kind: 'free' },
  );
  assert.deepEqual(
    offeringFromAnswer({ resolved: false, reason: 'no_price_for_country', hasLivePrice: true }),
    { kind: 'not_sold_here', reason: 'no_price_for_country' },
  );
  assert.deepEqual(
    offeringFromAnswer({ resolved: false, reason: 'course_not_available', hasLivePrice: false }),
    { kind: 'unavailable' },
  );
  assert.deepEqual(offeringFromAnswer(null), { kind: 'unavailable' });
});

test('a resolved price must include an integer amount and a valid currency', () => {
  assert.deepEqual(
    offeringFromAnswer({
      resolved: true,
      hasLivePrice: true,
      priceId: 'price-1',
      amountMinor: '1250',
      currencyCode: 'USD',
    }),
    { kind: 'paid', amountMinor: '1250', currencyCode: 'USD' },
  );
  assert.deepEqual(
    offeringFromAnswer({ resolved: true, hasLivePrice: true, priceId: 'price-1', amountMinor: '12.5', currencyCode: 'USD' }),
    { kind: 'not_sold_here', reason: 'unresolved_price' },
  );
  assert.deepEqual(
    offeringFromAnswer({ resolved: true, hasLivePrice: true, priceId: 'price-1', amountMinor: '-1', currencyCode: 'USD' }),
    { kind: 'not_sold_here', reason: 'unresolved_price' },
  );
  assert.deepEqual(
    offeringFromAnswer({ resolved: true, hasLivePrice: true, priceId: 'price-1', amountMinor: '1250', currencyCode: 'usd' }),
    { kind: 'not_sold_here', reason: 'unresolved_price' },
  );
});

test('price display uses integer minor units and currency-specific decimal places', () => {
  assert.equal(formatNativePrice('1299', 'USD'), 'USD 12.99');
  assert.equal(formatNativePrice('1200', 'UGX'), 'UGX 1200');
  assert.equal(formatNativePrice('1234', 'KWD'), 'KWD 1.234');
  assert.equal(formatNativePrice('-5', 'USD'), '-USD 0.05');
  assert.equal(formatNativePrice('12.5', 'USD'), 'USD 12.5');
});
