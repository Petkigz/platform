#!/usr/bin/env node
// One explicit Airtel Money collection probe, pinned to Uganda's UAT host.
//
// Required environment (use Airtel-issued UAT values; never production creds):
//   AIRTEL_UAT_CLIENT_ID
//   AIRTEL_UAT_CLIENT_SECRET
//   AIRTEL_UAT_MSISDN       provider-issued UAT number in +256… form
//   AIRTEL_UAT_AMOUNT_UGX   positive whole UGX amount
//
// Run only when ready to create one UAT payment prompt:
//   node --experimental-strip-types scripts/airtel-uganda-uat-probe.mjs --confirm-uat-payment
//
// This script cannot select a production endpoint. It creates at most one UAT
// collection request, then polls that request's status; it never retries the
// payment request, calls the refund API, or prints credentials, phone numbers,
// or raw provider responses. It does not test the application's webhook, SQL,
// or hosted Supabase. A UAT test number and any handset confirmation remain
// the operator's responsibility.

import { randomUUID } from 'node:crypto';
import { setTimeout as sleep } from 'node:timers/promises';

import { AirtelMoneyProvider } from '../web/src/lib/payments/airtel.ts';
import { nationalDigits } from '../web/src/lib/payments/markets.ts';

const UAT_BASE_URL = 'https://openapiuat.airtel.africa';
const REQUEST_TIMEOUT_MS = 15_000;
const POLL_INTERVAL_MS = 5_000;

function stop(message, code = 2) {
  console.error(message);
  process.exitCode = code;
}

function required(name) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`missing ${name}`);
  return value;
}

if (!process.argv.includes('--confirm-uat-payment')) {
  stop('No request sent. This probe creates one Airtel UAT payment prompt; rerun with --confirm-uat-payment only when using an Airtel-issued UAT test number.');
} else {
  let clientId;
  let clientSecret;
  let msisdn;
  let amountMinor;
  let timeoutSeconds;
  let configValid = true;

  try {
    clientId = required('AIRTEL_UAT_CLIENT_ID');
    clientSecret = required('AIRTEL_UAT_CLIENT_SECRET');
    msisdn = required('AIRTEL_UAT_MSISDN');
    const amountText = required('AIRTEL_UAT_AMOUNT_UGX');
    if (!nationalDigits(msisdn, 'UG')) throw new Error('AIRTEL_UAT_MSISDN must be a valid Ugandan E.164 number');
    if (!/^[1-9]\d*$/u.test(amountText)) throw new Error('AIRTEL_UAT_AMOUNT_UGX must be a positive whole number');
    amountMinor = BigInt(amountText);
    timeoutSeconds = Number(process.env.AIRTEL_UAT_TIMEOUT_SECONDS ?? '120');
    if (!Number.isSafeInteger(timeoutSeconds) || timeoutSeconds < 30 || timeoutSeconds > 600) {
      throw new Error('AIRTEL_UAT_TIMEOUT_SECONDS must be a whole number from 30 to 600');
    }
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'invalid probe configuration';
    configValid = false;
    stop(`UAT probe not started: ${reason}. No provider request was sent.`);
  }

  if (configValid) {
    const provider = new AirtelMoneyProvider({
      baseUrl: UAT_BASE_URL,
      clientId,
      clientSecret,
      country: 'UG',
      currency: 'UGX',
      // Refunds are deliberately not called by this probe; Airtel's market/API
      // refund path still requires separate sandbox confirmation.
      refundPath: '/merchant/v1/payments/refund/',
    }, 'airtel_money');
    const orderId = randomUUID();
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (input, init = {}) => originalFetch(input, {
      ...init,
      signal: init.signal ?? AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    try {
      const checkout = await provider.createCheckout({
        orderId,
        amount: { amountMinor, currency: 'UGX' },
        returnUrl: 'https://example.invalid/airtel-uat-return',
        description: 'Airtel Uganda UAT probe',
        msisdn,
      });
      if (checkout.kind !== 'pending') throw new Error('unexpected checkout response');

      console.log(`Airtel UAT accepted one collection request. Reference: ${checkout.providerReference}`);
      console.log('Polling this request only; no second payment prompt will be sent. Approve it only on the UAT test handset if required.');

      const deadline = Date.now() + timeoutSeconds * 1000;
      while (true) {
        const status = await provider.fetchPaymentStatus(checkout.providerReference);
        if (status.state === 'succeeded') {
          if (status.orderId !== orderId) {
            stop('Airtel UAT reported success for an unexpected order reference; treat this probe as failed.', 1);
          } else if (status.amount && (status.amount.amountMinor !== amountMinor || status.amount.currency !== 'UGX')) {
            stop('Airtel UAT reported success with an amount or currency different from the request; treat this probe as failed.', 1);
          } else {
            console.log(`Airtel UAT status: succeeded; order binding verified; amount echoed: ${status.amount ? 'yes' : 'no'}.`);
            console.log('No callback, application ledger write, refund, or production behavior was tested.');
            process.exitCode = 0;
          }
          break;
        }
        if (status.state === 'failed') {
          stop('Airtel UAT status: failed. Provider details are suppressed; no second payment request was sent.', 1);
          break;
        }
        if (Date.now() >= deadline) {
          stop(`Airtel UAT status remained ${status.state} after ${timeoutSeconds} seconds. The request was not repeated; inspect the UAT console before trying again.`, 3);
          break;
        }
        await sleep(POLL_INTERVAL_MS);
      }
    } catch (error) {
      const name = error instanceof Error ? error.name : 'Error';
      stop(`Airtel UAT probe failed (${name}); provider response details are suppressed. No automatic retry was made.`, 1);
    } finally {
      globalThis.fetch = originalFetch;
    }
  }
}
