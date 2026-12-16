import { getGasDeployUrl } from './storage';

export type GasSubmissionType = 'score' | 'organism' | 'trait' | 'ai';

export interface GasScorePayload {
  type: 'score' | 'organism' | 'trait';
  className: number | string;
  seatNumber: number | string;
  school: string;
  score: number;
  submissionId: string;
}

export interface GasAiPayload {
  type: 'ai';
  school: string;
  className: number | string;
  seatNumber: number | string;
  caseId: string;
  answer: string;
  score: number;
  feedback: string;
  submissionId: string;
}

export type GasSubmissionPayload = GasScorePayload | GasAiPayload;

export interface GasSubmitResponse {
  status: 'success';
  duplicate?: boolean;
  message?: string;
}

export interface SubmitToGasOptions {
  missingUrlMessage?: string;
  timeoutMs?: number;
}

export interface SubmissionTracker {
  fingerprint: string | null;
  submissionId: string | null;
}

const DEFAULT_TIMEOUT_MS = 20_000;

export const GAS_NETWORK_OR_TIMEOUT_ERROR =
  '無法確認成績是否已儲存，請再按一次上傳，系統不會重複記錄。';
export const GAS_RESPONSE_ERROR =
  '成績尚未確認儲存，請再試一次；若持續失敗，請告訴老師。';

export function createSubmissionId(): string {
  return crypto.randomUUID();
}

export function getOrCreateSubmissionId(
  tracker: SubmissionTracker,
  fingerprintData: Record<string, unknown>
): string {
  const fingerprint = JSON.stringify(fingerprintData);
  if (tracker.fingerprint === fingerprint && tracker.submissionId) {
    return tracker.submissionId;
  }
  const nextId = createSubmissionId();
  tracker.fingerprint = fingerprint;
  tracker.submissionId = nextId;
  return nextId;
}

export function resetSubmissionTracker(tracker: SubmissionTracker): void {
  tracker.fingerprint = null;
  tracker.submissionId = null;
}

/**
 * 將成績或作答紀錄透過 POST 傳送至 Google Apps Script 網頁應用程式，
 * 並確認回傳為合法 JSON 且 status === "success" 才視為成功。
 */
export async function submitToGas(
  payload: GasSubmissionPayload,
  options: SubmitToGasOptions = {}
): Promise<GasSubmitResponse> {
  const scriptURL = getGasDeployUrl();
  if (!scriptURL) {
    throw new Error(
      options.missingUrlMessage ||
        '尚未設定 Google Apps Script 部署網址（VITE_GAS_DEPLOY_URL）。'
    );
  }

  const controller = new AbortController();
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const timeoutId = globalThis.setTimeout(() => controller.abort(), timeoutMs);

  let response: Response;
  let rawText = '';
  try {
    try {
      // 必須使用 text/plain;charset=utf-8（且不加自訂標頭）：
      // 若使用 application/json 會觸發 CORS 預檢請求（OPTIONS），
      // 而 Google Apps Script 網頁應用程式無法回應 OPTIONS 預檢，會導致瀏覽器直接攔截。
      response = await fetch(scriptURL, {
        method: 'POST',
        redirect: 'follow',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
    } catch (err) {
      console.error('[submitToGas] 連線失敗或逾時：', err);
      throw new Error(GAS_NETWORK_OR_TIMEOUT_ERROR);
    }

    if (!response.ok) {
      console.error('[submitToGas] HTTP 狀態碼異常：', response.status, response.statusText);
      throw new Error(GAS_RESPONSE_ERROR);
    }

    try {
      rawText = await response.text();
    } catch (err) {
      console.error('[submitToGas] 無法讀取回應內容或逾時：', err);
      throw new Error(GAS_NETWORK_OR_TIMEOUT_ERROR);
    }
  } finally {
    globalThis.clearTimeout(timeoutId);
  }

  let data: unknown;
  try {
    data = JSON.parse(rawText);
  } catch (err) {
    console.error('[submitToGas] 回應非合法 JSON（可能為 HTML 錯誤頁）：', err, rawText.slice(0, 300));
    throw new Error(GAS_RESPONSE_ERROR);
  }

  if (
    typeof data !== 'object' ||
    data === null ||
    (data as { status?: unknown }).status !== 'success'
  ) {
    console.error('[submitToGas] GAS 回傳非成功狀態：', data);
    throw new Error(GAS_RESPONSE_ERROR);
  }

  return data as GasSubmitResponse;
}
