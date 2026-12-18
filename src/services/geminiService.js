const GEMINI_STORAGE_KEY = 'academic_archive_gemini_api_key';
const GEMINI_MODEL = 'gemini-3.5-flash-lite';

export function getSavedGeminiApiKey() {
  try {
    return localStorage.getItem(GEMINI_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function saveGeminiApiKey(apiKey) {
  localStorage.setItem(GEMINI_STORAGE_KEY, apiKey.trim());
}

export function removeGeminiApiKey() {
  localStorage.removeItem(GEMINI_STORAGE_KEY);
}

function mapGeminiError(status, rawMessage = '') {
  const msg = rawMessage.toLowerCase();

  if (
    status === 400 ||
    status === 401 ||
    status === 403 ||
    msg.includes('api key') ||
    msg.includes('permission')
  ) {
    return '입력하신 Gemini API 키가 올바르지 않거나 권한이 없습니다. Google AI Studio에서 키를 다시 확인해 주세요.';
  }

  if (status === 429 || msg.includes('quota') || msg.includes('rate limit')) {
    return 'Gemini API 무료 사용량(할당량)을 초과했습니다. 잠시 후 다시 시도하거나 새 API 키를 확인해 주세요.';
  }

  if (status >= 500) {
    return 'Google Gemini 서버가 일시적으로 혼잡합니다. 잠시 후 다시 시도해 주세요.';
  }

  return 'AI 초고 생성 중 문제가 발생했습니다. API 키와 인터넷 연결을 확인한 뒤 다시 시도해 주세요.';
}

export async function generateLessonDraft({ topic, apiKey, signal }) {
  const cleanKey = (apiKey || '').trim();
  if (!cleanKey) {
    throw new Error(
      'Gemini API 키가 입력되지 않았습니다. 위 설정 영역에서 API 키를 먼저 저장해 주세요.',
    );
  }

  const cleanTopic = (topic || '').trim();
  if (!cleanTopic) {
    throw new Error('생성할 수업 주제나 연구 아이디어를 입력해 주세요.');
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(cleanKey)}`;

  const prompt = `당신은 컴퓨터공학 및 교수법 전문가입니다.
다음 주제에 대해 아직 수업 전 단계에서 활용할 수 있는 "수업교안 설계 및 중간 산출물 초고"를 한국어로 작성해 주세요.

주제: ${cleanTopic}

응답은 반드시 아래 JSON 형식으로만 출력하세요(마크다운 코드블록 없이 순수 JSON만):
{
  "title": "명확하고 학술적인 교안 제목",
  "content": "1. 학습 목표\\n2. 핵심 개념 및 구성안\\n3. 실습 또는 토론 아이디어 (3~5문단으로 구체적으로 작성)",
  "tags": ["태그1", "태그2", "태그3"]
}`;

  let response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal,
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.7,
          responseMimeType: 'application/json',
        },
      }),
    });
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('생성이 취소되었습니다.');
    }
    throw new Error(
      '네트워크 연결에 실패했습니다. 인터넷 연결 상태를 확인한 뒤 다시 시도해 주세요.',
    );
  }

  if (!response.ok) {
    let errorMessage = '';
    try {
      const errData = await response.json();
      errorMessage = errData?.error?.message || '';
    } catch {
      // ignore json parse error
    }
    throw new Error(mapGeminiError(response.status, errorMessage));
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';

  try {
    const cleaned = text.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(cleaned);
    return {
      title: parsed.title || `${cleanTopic} 교안 초고`,
      content: parsed.content || text,
      tags: Array.isArray(parsed.tags) ? parsed.tags.slice(0, 5) : ['AI초고'],
    };
  } catch {
    return {
      title: `${cleanTopic} 교안 초고`,
      content: text.trim(),
      tags: ['AI초고', '교안설계'],
    };
  }
}
