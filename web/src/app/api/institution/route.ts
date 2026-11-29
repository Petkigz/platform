import { createHash, randomBytes, randomInt } from 'node:crypto';
import { NextResponse } from 'next/server';

import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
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
import {
  FINDING_MAX,
  NO_SUCH_FUNCTION,
  OLD_DATABASE_NOTE,
  STAFF_ENGLISH,
  STAFF_REASON_MAX,
  codeOf,
  emailOf,
  invoiceOf,
  isInstitutionKind,
  isRowId,
  nameOf,
  noteOf,
  reasonOf,
  seatPriceOf,
  seatsOf,
  seenOf,
  staffReasonOf,
  staffStatusOf,
  type StaffOutcome,
} from '@/lib/institution-staff';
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
 * What staff do at `/admin/institutions` is answered the same way
 * (`lib/institution-staff.ts`) since 2026-11-29.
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

  // -------------------------------------------------------------------------
  // What staff do at `/admin/institutions`
  // -------------------------------------------------------------------------
  //
  // Answered by name, each name with its own status (`institution-staff.ts`),
  // and the page has the sentence in the reader's language. What the database
  // said beyond a name it raised on purpose is logged here and sent to nobody.
  // Who may do which is the database's to say: the owner all four, governance
  // the domain check.

  const refuseStaff = (code: StaffOutcome) =>
    NextResponse.json({ ok: false, code, message: STAFF_ENGLISH[code] }, { status: staffStatusOf(code) });

  /** A function asked for; a request that could not be made is an error with no SQLSTATE. */
  const rpcOf = (fn: string, args?: Record<string, unknown>) =>
    supabase
      .rpc(fn, args)
      .then((r) => r, () => ({ data: null, error: { code: '', message: 'the request could not be made' } }));
  type Asked = Awaited<ReturnType<typeof rpcOf>>;

  /** What came back, as what it holds or as the refusal to send. */
  const answerOf = (fn: string, asked: Asked) => {
    if (!asked.error) {
      const data = asked.data && typeof asked.data === 'object' && !Array.isArray(asked.data) ? asked.data : {};
      return { data: data as Record<string, unknown>, refusal: null };
    }
    const code = staffReasonOf(asked.error);
    if (code === 'refused' || code === 'unconfirmed') {
      console.error(`institution: ${action} (${fn}) was ${code}:`, asked.error.message);
    }
    return { data: null, refusal: refuseStaff(code) };
  };

  /** One of the staff's functions, asked. */
  const askStaff = async (fn: string, args?: Record<string, unknown>) => answerOf(fn, await rpcOf(fn, args));

  /**
   * The same, for arguments the database may not take yet: `missing` is the
   * request server saying no function takes them, before anything ran. To
   * `askStaff()` that answer is one nobody can read.
   */
  const askStaffOrMissing = async (fn: string, args: Record<string, unknown>) => {
    const asked = await rpcOf(fn, args);
    if (asked.error?.code === NO_SUCH_FUNCTION) return { missing: true as const };
    return { missing: false as const, answer: answerOf(fn, asked) };
  };

  /**
   * The account an address belongs to. The owner knows a head teacher by
   * address, not by uuid, and the address is resolved here so that an id is
   * never trusted from the browser. Reading only: a lookup that got no answer
   * changed nothing, but the form says the same thing either way.
   */
  const accountOf = async (email: string) => {
    const { data, refusal } = await askStaff('institution_admin_candidate', { p_email: email });
    if (refusal) return { userId: null, refusal };
    const userId = typeof data.userId === 'string' ? data.userId : null;
    return userId ? { userId, refusal: null } : { userId: null, refusal: refuseStaff('account_not_found') };
  };

  if (action === 'create') {
    const code = codeOf(body.code);
    if (!code) return refuseStaff('code');
    const name = nameOf(body.name);
    if (!name) return refuseStaff('name');
    if (!isInstitutionKind(body.type)) return refuseStaff('kind');
    const adminEmail = emailOf(body.adminEmail);
    if (!adminEmail) return refuseStaff('email');
    const reason = reasonOf(body.reason, STAFF_REASON_MAX);
    if (!reason) return refuseStaff('reason');

    const account = await accountOf(adminEmail);
    if (account.refusal) return account.refusal;

    const { refusal } = await askStaff('create_institution', {
      p_code: code,
      p_name: name,
      p_type: body.type,
      p_admin_user_id: account.userId,
      p_reason: reason,
    });
    return refusal ?? NextResponse.json({ ok: true });
  }

  if (action === 'verifyDomain') {
    if (!isRowId(body.domainId)) return refuseStaff('domain_not_found');
    // Refusing is the answer to anything that is not plainly "it is there".
    if (typeof body.verified !== 'boolean') return refuseStaff('refused');
    const finding = reasonOf(body.reason, FINDING_MAX);
    if (!finding) return refuseStaff('finding');

    const { data, refusal } = await askStaff('verify_institution_domain', {
      p_domain_id: body.domainId,
      p_verified: body.verified,
      p_reason: finding,
    });
    if (refusal) return refusal;
    // What the database says it recorded, which is what the form reports.
    const status = data.status === 'verified' || data.status === 'rejected' ? data.status : null;
    if (status === null || (status === 'verified') !== body.verified) {
      console.error('institution: verifyDomain answered without the decision it recorded');
      return refuseStaff('unconfirmed');
    }
    return NextResponse.json({ ok: true, status });
  }

  if (action === 'setAdmin') {
    if (!isRowId(body.institutionId)) return refuseStaff('institution_not_found');
    if (typeof body.makeAdmin !== 'boolean') return refuseStaff('refused');
    const email = emailOf(body.email);
    if (!email) return refuseStaff('email');
    const reason = reasonOf(body.reason, STAFF_REASON_MAX);
    if (!reason) return refuseStaff('reason');

    const account = await accountOf(email);
    if (account.refusal) return account.refusal;

    const { data, refusal } = await askStaff('set_institution_admin', {
      p_institution: body.institutionId,
      p_user_id: account.userId,
      p_make_admin: body.makeAdmin,
      p_reason: reason,
    });
    if (refusal) return refusal;
    const role = data.role === 'admin' || data.role === 'member' ? data.role : null;
    if (role === null || (role === 'admin') !== body.makeAdmin) {
      console.error('institution: setAdmin answered without the role it recorded');
      return refuseStaff('unconfirmed');
    }
    return NextResponse.json({ ok: true, role });
  }

  // -------------------------------------------------------------------------
  // Seats
  // -------------------------------------------------------------------------
  //
  // `recordSeats` is the staff half: an invoice, written down, answered by
  // name like the three above. `issueSeats` and `voidSeat` are the school's
  // half (`seat-desk.ts`).
  //
  // **An order written down twice is twice the codes**, and nothing unique
  // stops it: one invoice can honestly pay for two courses. So the form
  // sends how many orders the institution had when the page was read, and
  // the database compares that under the institution's lock
  // (`20261281169000`): a different count is `changed` and nothing is
  // written. A database that does not have that migration yet is told by the
  // request server's own answer, before anything ran; this then looks and
  // writes as it did before, two statements with the time between them left
  // open, and says so in the log. That half goes once the migration is on
  // every database this is deployed against.

  if (action === 'recordSeats') {
    if (!isRowId(body.institutionId)) return refuseStaff('institution_not_found');
    if (!isRowId(body.courseId)) return refuseStaff('not_published');
    const seats = seatsOf(body.seats);
    if (seats === null) return refuseStaff('seats');
    const invoice = invoiceOf(body.invoiceReference);
    if (!invoice) return refuseStaff('invoice');
    // The amount as it was typed, never as a fraction: a price is a whole
    // number of the currency's smallest unit, and which unit that is depends
    // on the currency.
    const price = seatPriceOf(body.unitPrice, body.currency);
    if (!price.ok) return refuseStaff(price.fault);
    const note = noteOf(body.note);
    if (!note) return refuseStaff('note');
    const reason = reasonOf(body.reason, STAFF_REASON_MAX);
    if (!reason) return refuseStaff('reason');
    const seen = seenOf(body.seen);
    if (seen === null) return refuseStaff('refused');

    const order = {
      p_institution: body.institutionId,
      p_course: body.courseId,
      p_seats: seats,
      p_invoice_reference: invoice,
      p_reason: reason,
      p_unit_price_minor: price.price === null ? null : price.price.minor,
      p_currency: price.price === null ? null : price.price.currency,
      p_note: note.note,
    };
    const compared = await askStaffOrMissing('record_institution_seat_order', { ...order, p_seen: seen });
    let recorded;
    if (compared.missing) {
      console.warn(`institution: ${OLD_DATABASE_NOTE}`);
      const looked = await askStaff('institution_seat_directory');
      if (looked.refusal) return looked.refusal;
      const rows = Array.isArray(looked.data.institutions) ? looked.data.institutions : null;
      if (rows === null) {
        console.error('institution: recordSeats could not read how many orders there are');
        return refuseStaff('refused');
      }
      const row = rows.find(
        (entry) => entry && typeof entry === 'object' && (entry as { institutionId?: unknown }).institutionId === body.institutionId,
      ) as { orders?: unknown } | undefined;
      // An institution that has bought nothing is not in the list.
      const now = row === undefined ? 0 : row.orders;
      if (now !== seen) return refuseStaff('changed');
      recorded = await askStaff('record_institution_seat_order', order);
    } else {
      recorded = compared.answer;
    }
    const { data, refusal } = recorded;
    if (refusal) return refusal;
    if (data.seats !== seats) {
      console.error('institution: recordSeats answered without the number it recorded');
      return refuseStaff('unconfirmed');
    }
    return NextResponse.json({ ok: true, seats });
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
