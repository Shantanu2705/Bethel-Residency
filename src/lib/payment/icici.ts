import crypto from 'node:crypto';

export type IciciEnvironment = 'UAT' | 'LIVE';

export function getAppOrigin(request: {
  headers: Headers;
  nextUrl: { origin: string };
}): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, '');
  }
  const forwardedHost = request.headers.get('x-forwarded-host');
  const forwardedProto = request.headers.get('x-forwarded-proto') || 'https';
  if (forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`;
  }
  return request.nextUrl.origin;
}

export interface IciciConfig {
  env: IciciEnvironment;
  merchantId: string;
  aggregatorId: string;
  secretKey: string;
  allowSandboxFallback: boolean;
  endpoints: {
    initiateSale: string;
    command: string;
    generateQr: string;
  };
}

const ICICI_ENDPOINTS: Record<IciciEnvironment, IciciConfig['endpoints']> = {
  UAT: {
    initiateSale: 'https://pgpayuat.icicibank.com/tsp/pg/api/v2/initiateSale',
    command: 'https://pgpayuat.icicibank.com/tsp/pg/api/command?reqType=JSON',
    generateQr: 'https://pgpayuat.icicibank.com/tsp/pg/api/generateQR',
  },
  LIVE: {
    initiateSale: 'https://pgpay.icicibank.com/pg/api/v2/initiateSale',
    command: 'https://pgpay.icicibank.com/pg/api/command?reqType=JSON',
    generateQr: 'https://pgpay.icicibank.com/pg/api/generateQR',
  },
};

export function getIciciConfig(): IciciConfig {
  const rawEnv = (process.env.ICICI_PG_ENV || 'UAT').toUpperCase();
  const env: IciciEnvironment = rawEnv === 'LIVE' ? 'LIVE' : 'UAT';

  const merchantId = process.env.ICICI_PG_MERCHANT_ID?.trim();
  const aggregatorId = process.env.ICICI_PG_AGGREGATOR_ID?.trim();
  const secretKey = process.env.ICICI_PG_SECRET_KEY?.trim();

  if (!merchantId || !aggregatorId || !secretKey) {
    throw new Error(
      'Missing ICICI Payment Gateway credentials. Set ICICI_PG_MERCHANT_ID, ICICI_PG_AGGREGATOR_ID, and ICICI_PG_SECRET_KEY in environment variables.'
    );
  }

  return {
    env,
    merchantId,
    aggregatorId,
    secretKey,
    allowSandboxFallback:
      env === 'UAT' && process.env.ICICI_PG_SANDBOX_FALLBACK !== 'false',
    endpoints: ICICI_ENDPOINTS[env],
  };
}

async function parseJsonSafe(response: Response): Promise<Record<string, unknown>> {
  const text = await response.text();
  if (!text) {
    return {};
  }
  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    throw new Error(
      `Unexpected non-JSON response from ICICI gateway (HTTP ${response.status})`
    );
  }
}

/**
 * Formats a Date in Asia/Kolkata (IST) as YYYYMMDDHHmmss per ICICI PG spec.
 */
export function formatIstTimestamp(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(date);

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? '00';

  return `${get('year')}${get('month')}${get('day')}${get('hour')}${get('minute')}${get('second')}`;
}

export function generateMerchantTxnNo(prefix = 'BR'): string {
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${prefix}${formatIstTimestamp()}${suffix}`;
}

export function sanitizeMobileNo(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length > 10 && digits.startsWith('91')) {
    return digits.slice(-10);
  }
  return digits.slice(-10) || '9999999999';
}

/**
 * Generates ICICI PG secureHash using HMAC-SHA256 over alphabetically sorted
 * top-level keys (excluding secureHash). Nested objects/arrays are JSON-stringified.
 */
export function generateSecureHash(
  payload: Record<string, unknown>,
  secretKey: string
): string {
  const sortedKeys = Object.keys(payload).sort();
  let hashText = '';

  for (const key of sortedKeys) {
    if (key === 'secureHash') continue;
    const value = payload[key];
    if (value === undefined || value === null) continue;

    if (typeof value === 'object') {
      hashText += JSON.stringify(value);
    } else {
      hashText += String(value);
    }
  }

  return crypto
    .createHmac('sha256', secretKey)
    .update(hashText, 'utf8')
    .digest('hex');
}

export function verifySecureHash(
  payload: Record<string, unknown>,
  secretKey: string
): boolean {
  const incomingHash = payload.secureHash;
  if (typeof incomingHash !== 'string' || !incomingHash) {
    return false;
  }

  const expectedHash = generateSecureHash(payload, secretKey);
  const incomingBuf = Buffer.from(incomingHash.toLowerCase(), 'utf8');
  const expectedBuf = Buffer.from(expectedHash.toLowerCase(), 'utf8');

  if (incomingBuf.length !== expectedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(incomingBuf, expectedBuf);
}

export interface InitiateSaleInput {
  amount: string;
  customerEmail: string;
  customerMobile: string;
  customerName: string;
  merchantTxnNo: string;
  returnURL: string;
  origin: string;
  addlParam1?: string;
  addlParam2?: string;
  txnDate?: string;
}

export interface InitiateSaleResponse {
  responseCode?: string;
  responseDescription?: string;
  respDescription?: string;
  merchantId?: string;
  aggregatorID?: string;
  merchantTxnNo?: string;
  redirectURI?: string;
  tranCtx?: string;
  secureHash?: string;
  [key: string]: unknown;
}

export async function initiateIciciSale(input: InitiateSaleInput): Promise<{
  redirectUrl: string;
  tranCtx: string;
  merchantTxnNo: string;
  isSandboxFallback: boolean;
  raw: InitiateSaleResponse;
}> {
  const config = getIciciConfig();
  const txnDate = input.txnDate ?? formatIstTimestamp();

  const payload: Record<string, unknown> = {
    addlParam1: input.addlParam1 ?? '',
    addlParam2: input.addlParam2 ?? '',
    aggregatorID: config.aggregatorId,
    amount: input.amount,
    currencyCode: '356',
    customerEmailID: input.customerEmail,
    customerMobileNo: sanitizeMobileNo(input.customerMobile),
    customerName: input.customerName.trim().slice(0, 60),
    merchantId: config.merchantId,
    merchantTxnNo: input.merchantTxnNo,
    payType: '0',
    returnURL: input.returnURL,
    transactionType: 'SALE',
    txnDate,
  };

  const secureHash = generateSecureHash(payload, config.secretKey);
  const body = { ...payload, secureHash };

  let data: InitiateSaleResponse = {};
  let responseOk = false;
  let httpStatus = 0;

  try {
    const response = await fetch(config.endpoints.initiateSale, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      cache: 'no-store',
    });
    httpStatus = response.status;
    responseOk = response.ok;
    data = (await parseJsonSafe(response)) as InitiateSaleResponse;
  } catch (err) {
    if (!config.allowSandboxFallback) {
      throw err;
    }
    data = {
      responseCode: 'NET_ERR',
      responseDescription:
        err instanceof Error ? err.message : 'UAT endpoint unreachable',
    };
  }

  if (responseOk && data.redirectURI && data.tranCtx) {
    const separator = data.redirectURI.includes('?') ? '&' : '?';
    const redirectUrl = `${data.redirectURI}${separator}tranCtx=${encodeURIComponent(data.tranCtx)}`;

    return {
      redirectUrl,
      tranCtx: data.tranCtx,
      merchantTxnNo: input.merchantTxnNo,
      isSandboxFallback: false,
      raw: data,
    };
  }

  const reason =
    data.responseDescription ||
    data.respDescription ||
    data.responseCode ||
    `HTTP ${httpStatus}`;

  const isInactiveMerchant =
    config.allowSandboxFallback &&
    (String(reason).toLowerCase().includes('inactive') ||
      ['P1006', 'P1008', 'P1011', 'NET_ERR'].includes(
        String(data.responseCode ?? '')
      ));

  if (isInactiveMerchant) {
    console.warn(
      `[ICICI PG UAT] Falling back to local UAT simulator for ${input.merchantTxnNo} (${reason})`
    );
    return {
      redirectUrl: `${input.origin}/booking/checkout?txnNo=${encodeURIComponent(input.merchantTxnNo)}`,
      tranCtx: 'UAT_SANDBOX',
      merchantTxnNo: input.merchantTxnNo,
      isSandboxFallback: true,
      raw: data,
    };
  }

  throw new Error(`ICICI Initiate Sale failed: ${reason}`);
}

export interface IciciStatusResponse {
  responseCode?: string;
  responseDescription?: string;
  respDescription?: string;
  txnResponseCode?: string;
  txnRespDescription?: string;
  txnStatus?: string;
  amount?: string;
  merchantId?: string;
  aggregatorID?: string;
  merchantTxnNo?: string;
  txnID?: string;
  txnAuthID?: string;
  paymentMode?: string;
  paymentSubInstType?: string;
  paymentDateTime?: string;
  secureHash?: string;
  [key: string]: unknown;
}

export async function checkIciciTransactionStatus(params: {
  originalTxnNo: string;
  merchantTxnNo?: string;
}): Promise<IciciStatusResponse> {
  const config = getIciciConfig();
  const payload: Record<string, unknown> = {
    aggregatorID: config.aggregatorId,
    merchantId: config.merchantId,
    merchantTxnNo: params.merchantTxnNo ?? generateMerchantTxnNo('ST'),
    originalTxnNo: params.originalTxnNo,
    transactionType: 'STATUS',
  };

  const secureHash = generateSecureHash(payload, config.secretKey);
  const body = { ...payload, secureHash };

  const response = await fetch(config.endpoints.command, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`ICICI Status Check failed with HTTP ${response.status}`);
  }

  return (await parseJsonSafe(response)) as IciciStatusResponse;
}

export async function initiateIciciRefund(params: {
  originalTxnNo: string;
  amount: string;
  refundTxnNo?: string;
}): Promise<Record<string, unknown>> {
  const config = getIciciConfig();
  const payload: Record<string, unknown> = {
    aggregatorID: config.aggregatorId,
    amount: params.amount,
    merchantId: config.merchantId,
    merchantTxnNo: params.refundTxnNo ?? generateMerchantTxnNo('RF'),
    originalTxnNo: params.originalTxnNo,
    transactionType: 'REFUND',
  };

  const secureHash = generateSecureHash(payload, config.secretKey);
  const body = { ...payload, secureHash };

  const response = await fetch(config.endpoints.command, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`ICICI Refund failed with HTTP ${response.status}`);
  }

  return await parseJsonSafe(response);
}

export type NormalizedPaymentState = 'paid' | 'pending' | 'failed';

const SUCCESS_CODES = new Set(['0', '00', '000', '0000', 'SUC', 'P1000', 'A1000']);
const PENDING_CODES = new Set(['P0030', 'U1000', 'P1102', 'P1106']);

export function interpretIciciStatus(
  data: Record<string, unknown>
): NormalizedPaymentState {
  const txnStatus = String(data.txnStatus ?? '').toUpperCase();
  const txnResponseCode = String(data.txnResponseCode ?? '').toUpperCase();
  const responseCode = String(data.responseCode ?? '').toUpperCase();

  if (txnStatus === 'SUC' || SUCCESS_CODES.has(txnResponseCode)) {
    return 'paid';
  }

  if (!txnStatus && (responseCode === '0000' || responseCode === '000')) {
    return 'paid';
  }

  if (
    PENDING_CODES.has(responseCode) ||
    PENDING_CODES.has(txnResponseCode) ||
    txnStatus === 'REQ'
  ) {
    return 'pending';
  }

  return 'failed';
}
