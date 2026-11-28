import { createHash, randomBytes, randomInt } from 'node:crypto';
import { NextResponse } from 'next/server';

import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import { institutionRefusal } from '@/lib/institution';
import {
  ADMIN_ENGLISH,
  adminReasonOf,
  adminStatusOf,
  brandingFault,
  domainOf,
  isKeyId,
  isKeyName,
  typed,
  type AdminOutcome,
} from '@/lib/institution-admin';
import {
  MEMBERSHIP_ENGLISH,
  membershipReasonOf,
  membershipStatusOf,
  type MembershipOutcome,
} from '@/lib/institution-outcome';
import { SEAT_ENGLISH, batchOf, isSeatId, seatReasonOf, seatStatusOf, type SeatOutcome } from '@/lib/seat-desk';
import { generateSeatCode, formatSeatCode, seatCodeTail } from '@/lib/seats';

/**
 * The institution console's writes.
 *
 * Every rule is the database's: who is an administrator, which flag is on, what
 * a domain claim may look like, when a key stops working. This route picks the
 * function and turns a refusal into a sentence.
 *
 * **The key secret is generated here and never sent to the database.** Only its
 * SHA-256 crosses the wire, so the plaintext exists in this process for the
 * length of one response — long enough to show it once — and in nobody's table
 * afterwards. That is why `create_institution_api_key()` takes a prefix and a
 * hash rather than a secret.
 *
 * **What a member or an administrator asks is answered with a name.** Joining
 * and leaving (`lib/institution-outcome.ts`), and saving how the institution
 * looks, claiming a domain, creating a key and revoking one
 * (`lib/institution-admin.ts`), answer `{ ok: false, code }` with that name's
 * own status, and the page has the sentence in the reader's language. What
 * the database said beyond a name it raised on purpose is logged here and
 * sent to nobody. The English `message` beside the name is for a caller with
 * no words of its own.
 *
 * The staff's actions and the seats desk belong to screens that are in
 * English and still read `message`.
 */
export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: false, message: 'Supabase is not configured.' }, { status: 503 });
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: 'Malformed request.' }, { status: 400 });
  }
  const body = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ ok: false, code: 'not_signed_in', message: 'Sign in first.' }, { status: 401 });
  }

  const action = typeof body.action === 'string' ? body.action : '';
  const str = (value: unknown): string | null =>
    typeof value === 'string' && value.trim() !== '' ? value.trim() : null;

  const fail = (message: string, status = 400) =>
    NextResponse.json({ ok: false, ...institutionRefusal(message) }, { status });

  // -------------------------------------------------------------------------
  // What an institution's administrator fills in
  // -------------------------------------------------------------------------
  //
  // Answered by name, each name with its own status. What the database said
  // beyond a name it raised on purpose is logged here and sent to nobody.

  const refuseAdmin = (code: AdminOutcome) =>
    NextResponse.json({ ok: false, code, message: ADMIN_ENGLISH[code] }, { status: adminStatusOf(code) });

  /** One of the four functions, asked; a request that could not be made is an error with no SQLSTATE. */
  const askAdmin = async (fn: string, args: Record<string, unknown>) => {
    const asked = await supabase
      .rpc(fn, args)
      .then((r) => r, () => ({ data: null, error: { code: '', message: 'the request could not be made' } }));
    if (!asked.error) {
      const data = asked.data && typeof asked.data === 'object' && !Array.isArray(asked.data) ? asked.data : {};
      return { data: data as Record<string, unknown>, refusal: null };
    }
    const code = adminReasonOf(asked.error);
    if (code === 'refused' || code === 'unconfirmed') {
      console.error(`institution: ${action} was ${code}:`, asked.error.message);
    }
    return { data: null, refusal: refuseAdmin(code) };
  };

  if (action === 'branding') {
    const displayName = typed(body.displayName);
    const logoUrl = typed(body.logoUrl);
    const fault = brandingFault({ displayName, logoUrl });
    if (fault) return refuseAdmin(fault);

    const { refusal } = await askAdmin('update_institution_branding', {
      p_display_name: displayName,
      p_tagline: typed(body.tagline),
      p_accent: typed(body.accent),
      p_logo_url: logoUrl,
    });
    return refusal ?? NextResponse.json({ ok: true });
  }

  if (action === 'claim') {
    // The database would lower it and cut the scheme and the path itself; it
    // is sent already cut so that what is refused here is what it would refuse.
    const domain = domainOf(body.domain);
    if (!domain) return refuseAdmin('domain');

    const { data, refusal } = await askAdmin('claim_institution_domain', { p_domain: domain });
    return refusal ?? NextResponse.json({ ok: true, ...data });
  }

  if (action === 'createKey') {
    const name = typed(body.name);
    if (!name || !isKeyName(name)) return refuseAdmin('key_name');

    const prefix = randomBytes(6).toString('hex');
    const secret = randomBytes(32).toString('base64url');
    const hash = createHash('sha256').update(secret).digest('hex');

    const { data, refusal } = await askAdmin('create_institution_api_key', {
      p_name: name,
      p_prefix: prefix,
      p_hash: hash,
    });
    if (refusal) return refusal;

    // The only time the whole key exists. It is not stored anywhere, so there is
    // no "show it again" and the screen has to say so.
    return NextResponse.json({
      ok: true,
      ...data,
      key: `ayi_${prefix}_${secret}`,
      shownOnce: true,
    });
  }

  if (action === 'revokeKey') {
    const keyId = typed(body.keyId);
    if (!keyId || !isKeyId(keyId)) return refuseAdmin('key_not_found');
    const reason = typed(body.reason);
    if (!reason) return refuseAdmin('reason');

    const { refusal } = await askAdmin('revoke_institution_api_key', {
      p_key_id: keyId,
      p_reason: reason,
    });
    return refusal ?? NextResponse.json({ ok: true });
  }

  if (action === 'create') {
    const code = str(body.code);
    const name = str(body.name);
    const type = str(body.type);
    const adminEmail = str(body.adminEmail);
    const reason = str(body.reason);
    if (!code || !name || !type || !adminEmail) {
      return NextResponse.json(
        {
          ok: false,
          message: 'A code, a name, a type and the administrator’s email address are all needed.',
        },
        { status: 400 },
      );
    }
    if (!reason) {
      return NextResponse.json(
        { ok: false, code: 'reason_required', message: 'Write a reason. Somebody will read it.' },
        { status: 400 },
      );
    }

    // The owner knows the head teacher by address, not by uuid. The lookup is a
    // function of its own so the form never needs a second screen, and so the
    // address is resolved once rather than being trusted from the browser as an
    // id somebody could have swapped.
    const { data: candidate, error: lookupError } = await supabase.rpc(
      'institution_admin_candidate',
      { p_email: adminEmail },
    );
    if (lookupError) return fail(lookupError.message);
    const userId = (candidate as { userId?: string } | null)?.userId;
    if (!userId) {
      return NextResponse.json(
        { ok: false, code: 'admin_not_found', message: 'That account does not exist.' },
        { status: 400 },
      );
    }

    const { data, error } = await supabase.rpc('create_institution', {
      p_code: code,
      p_name: name,
      p_type: type,
      p_admin_user_id: userId,
      p_reason: reason,
    });
    if (error) return fail(error.message);
    return NextResponse.json({ ok: true, ...(data as object) });
  }

  if (action === 'verifyDomain') {
    const domainId = str(body.domainId);
    const verified = body.verified === true;
    const reason = str(body.reason);
    if (!domainId) {
      return NextResponse.json({ ok: false, message: 'Which claim?' }, { status: 400 });
    }
    if (!reason) {
      return NextResponse.json(
        { ok: false, code: 'reason_required', message: 'Write a reason. Somebody will read it.' },
        { status: 400 },
      );
    }
    const { data, error } = await supabase.rpc('verify_institution_domain', {
      p_domain_id: domainId,
      p_verified: verified,
      p_reason: reason,
    });
    if (error) return fail(error.message);
    return NextResponse.json({ ok: true, ...(data as object) });
  }

  if (action === 'setAdmin') {
    const institutionId = str(body.institutionId);
    const email = str(body.email);
    const makeAdmin = body.makeAdmin === true;
    const reason = str(body.reason);
    if (!institutionId || !email) {
      return NextResponse.json(
        { ok: false, message: 'Which institution, and which account?' },
        { status: 400 },
      );
    }
    if (!reason) {
      return NextResponse.json(
        { ok: false, code: 'reason_required', message: 'Write a reason. Somebody will read it.' },
        { status: 400 },
      );
    }
    const { data: candidate, error: lookupError } = await supabase.rpc(
      'institution_admin_candidate',
      { p_email: email },
    );
    if (lookupError) return fail(lookupError.message);
    const userId = (candidate as { userId?: string } | null)?.userId;
    if (!userId) {
      return NextResponse.json(
        { ok: false, code: 'admin_not_found', message: 'That account does not exist.' },
        { status: 400 },
      );
    }
    const { data, error } = await supabase.rpc('set_institution_admin', {
      p_institution: institutionId,
      p_user_id: userId,
      p_make_admin: makeAdmin,
      p_reason: reason,
    });
    if (error) return fail(error.message);
    return NextResponse.json({ ok: true, ...(data as object) });
  }

  // -------------------------------------------------------------------------
  // Seats
  // -------------------------------------------------------------------------
  //
  // `recordSeats` is the staff half: an invoice, recorded, and it still
  // answers staff with an English sentence. `issueSeats` and `voidSeat` are
  // the school's half: answered by name, each name with its own status
  // (`seat-desk.ts`), and the desk has the sentence in the reader's language.

  if (action === 'recordSeats') {
    const institutionId = str(body.institutionId);
    const courseId = str(body.courseId);
    const seats = Number(body.seats);
    const invoiceReference = str(body.invoiceReference);
    const reason = str(body.reason);

    if (!institutionId || !courseId) {
      return NextResponse.json(
        { ok: false, message: 'Which institution, and which course?' },
        { status: 400 },
      );
    }
    if (!Number.isInteger(seats) || seats < 1 || seats > 500) {
      return NextResponse.json(
        { ok: false, code: 'seats_out_of_range', message: 'Choose between 1 and 500 seats for one order.' },
        { status: 400 },
      );
    }
    if (!invoiceReference) {
      return NextResponse.json(
        {
          ok: false,
          code: 'invoice_required',
          message:
            'Record the invoice or transfer reference. A seat with no record of payment is a seat somebody will argue about.',
        },
        { status: 400 },
      );
    }
    if (!reason) {
      return NextResponse.json(
        { ok: false, code: 'reason_required', message: 'Write a reason. Somebody will read it.' },
        { status: 400 },
      );
    }

    // A price is either recorded in full — minor units and a currency — or not
    // at all. Half of one would be a number the owner never said.
    const priceRaw = body.unitPrice;
    const currency = str(body.currency)?.toUpperCase() ?? null;
    let unitPriceMinor: number | null = null;
    if (priceRaw !== undefined && priceRaw !== null && String(priceRaw).trim() !== '') {
      const amount = Number(priceRaw);
      if (!Number.isFinite(amount) || amount < 0) {
        return NextResponse.json(
          { ok: false, message: 'A price is a number of zero or more.' },
          { status: 400 },
        );
      }
      if (!currency || !/^[A-Z]{3}$/.test(currency)) {
        return NextResponse.json(
          {
            ok: false,
            code: 'money_incomplete',
            message: 'Give both the price per seat and the currency, or neither. Half a price is not a record.',
          },
          { status: 400 },
        );
      }
      unitPriceMinor = Math.round(amount * 100);
    }

    const { data, error } = await supabase.rpc('record_institution_seat_order', {
      p_institution: institutionId,
      p_course: courseId,
      p_seats: seats,
      p_invoice_reference: invoiceReference,
      p_reason: reason,
      p_unit_price_minor: unitPriceMinor,
      p_currency: unitPriceMinor === null ? null : currency,
      p_note: str(body.note),
    });
    if (error) return fail(error.message);
    return NextResponse.json({ ok: true, ...(data as object) });
  }

  const refuseSeat = (code: SeatOutcome) =>
    NextResponse.json({ ok: false, code, message: SEAT_ENGLISH[code] }, { status: seatStatusOf(code) });

  /**
   * One of the school's two functions, asked. A request that could not be
   * made is an error with no SQLSTATE: whether it was carried out is not
   * known, and that is what is answered.
   */
  const askSeat = async (fn: string, args: Record<string, unknown>) => {
    const asked = await supabase
      .rpc(fn, args)
      .then((r) => r, () => ({ data: null, error: { code: '', message: 'the request could not be made' } }));
    if (!asked.error) {
      const data = asked.data && typeof asked.data === 'object' && !Array.isArray(asked.data) ? asked.data : {};
      return { data: data as Record<string, unknown>, refusal: null };
    }
    const code = seatReasonOf(asked.error);
    if (code === 'refused' || code === 'unconfirmed') {
      console.error(`institution: ${action} was ${code}:`, asked.error.message);
    }
    return { data: null, refusal: refuseSeat(code) };
  };

  if (action === 'issueSeats') {
    const orderId = str(body.orderId);
    // An id the database would refuse as malformed is an order that is not there.
    if (!orderId || !isSeatId(orderId)) return refuseSeat('order_not_found');
    const count = batchOf(body.count);
    if (count === null) return refuseSeat('count');

    // The codes are made here and never stored. Only a hash and the last four
    // characters cross the wire, exactly as API keys do — so this response is
    // the only place the codes will ever exist.
    const codes = Array.from({ length: count }, () => generateSeatCode((max) => randomInt(max)));
    const { data, refusal } = await askSeat('issue_institution_seat_codes', {
      p_order: orderId,
      p_codes: codes.map((code) => ({
        hash: createHash('sha256').update(code).digest('hex'),
        tail: seatCodeTail(code),
      })),
    });
    if (refusal) return refusal;

    return NextResponse.json({
      ok: true,
      issued: typeof data.issued === 'number' ? data.issued : count,
      codes: codes.map(formatSeatCode),
      shownOnce: true,
    });
  }

  if (action === 'voidSeat') {
    const codeId = str(body.codeId);
    if (!codeId || !isSeatId(codeId)) return refuseSeat('code_not_found');
    const reason = str(body.reason);
    if (!reason) return refuseSeat('reason');

    const { data, refusal } = await askSeat('void_institution_seat_code', {
      p_code: codeId,
      p_reason: reason,
    });
    if (refusal) return refusal;
    // Withdrawing twice is not an error to the database: it changes nothing
    // the second time and says so, and so does this.
    return NextResponse.json({
      ok: true,
      voided: data.voided === true,
      alreadyVoided: data.alreadyVoided === true,
      entitlementRevoked: data.entitlementRevoked === true,
    });
  }

  if (action === 'join' || action === 'leave') {
    const refuse = (code: MembershipOutcome) =>
      NextResponse.json({ ok: false, code, message: MEMBERSHIP_ENGLISH[code] }, { status: membershipStatusOf(code) });

    const asked = await supabase
      .rpc(action === 'join' ? 'join_institution' : 'leave_institution')
      .then((r) => r, () => ({ data: null, error: { code: '', message: 'the request could not be made' } }));
    if (asked.error) {
      const code = membershipReasonOf(asked.error);
      if (code === 'refused' || code === 'unconfirmed') {
        console.error(`institution: ${action} was ${code}:`, asked.error.message);
      }
      return refuse(code);
    }
    const data = asked.data && typeof asked.data === 'object' && !Array.isArray(asked.data) ? asked.data : {};
    return NextResponse.json({ ok: true, ...(data as object) });
  }

  return NextResponse.json({ ok: false, message: 'Unknown action.' }, { status: 400 });
}
