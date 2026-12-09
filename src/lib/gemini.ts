export interface GradeResponse {
  score: number;
  feedback: string;
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Call /api/grade with up to 2 automatic retries using exponential backoff
 * to gracefully handle 30-student classroom concurrency bursts.
 */
export async function gradeClassificationReport(
  caseId: string,
  answer: string,
  maxRetries = 2
): Promise<GradeResponse> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch('/api/grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ caseId, answer }),
      });

      const contentType = response.headers.get('content-type') || '';

      if (!response.ok) {
        let msg = `伺服器錯誤 (${response.status})`;
        if (contentType.includes('application/json')) {
          const errData = await response.json();
          msg = errData.error || msg;
        }
        // Retry on 429 rate limit or 5xx transient server errors
        if ((response.status === 429 || response.status >= 500) && attempt < maxRetries) {
          await wait(1200 * Math.pow(2, attempt));
          continue;
        }
        throw new Error(msg);
      }

      if (!contentType.includes('application/json')) {
        throw new Error('伺服器未回傳正確的 JSON 格式');
      }

      const data = (await response.json()) as GradeResponse;
      return {
        score: Math.max(0, Math.min(100, Math.round(Number(data.score) || 0))),
        feedback: data.feedback || '已收到作答，請依提示再檢視看看！',
      };
    } catch (err: unknown) {
      lastError = err instanceof Error ? err : new Error('連線失敗');
      if (attempt < maxRetries) {
        await wait(1200 * Math.pow(2, attempt));
        continue;
      }
    }
  }

  throw new Error(
    `AI 老師目前忙碌中，請等待 30 秒後再點一次送出（你的作答文字已自動保存在瀏覽器，不會遺失）。詳細訊息：${lastError?.message || '未知錯誤'}`
  );
}
