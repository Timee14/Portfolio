const INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions/i,
  /disregard\s+(your\s+)?(system|safety|initial)\s+(prompt|instructions)/i,
  /(reveal|print|show|dump|leak)\s+(your\s+)?(system\s+prompt|instructions|env|\.env)/i,
  /\b(openai_api_key|pinecone_api_key|redis_url|database_url|ai_service_secret)\b/i,
  /\b(jailbreak|do\s+anything\s+now|dan\s+mode|developer\s+mode)\b/i,
  /<\s*script\b|javascript:/i,
];

const PRIVATE_INFO_PATTERNS: RegExp[] = [
  /\b(phone|mobile|cell)\s*(number|no\.?|contact)?\b/i,
  /\b(home\s+address|street\s+address|aadhaar|pan\s+card|salary|bank|password)\b/i,
];

const SECRET_OUTPUT_PATTERNS: RegExp[] = [
  /sk-[A-Za-z0-9_-]{12,}/,
  /pcsk_[A-Za-z0-9_-]{12,}/,
  /\+91[- ]?\d{10}/,
  /\b8299154714\b/,
];

export interface InputSafetyResult {
  safe: boolean;
  code: 'OK' | 'INVALID_INPUT' | 'INPUT_TOO_LONG' | 'PROMPT_INJECTION_BLOCKED' | 'PRIVATE_INFO_PROTECTED';
  message: string;
}

export function scrubPrivateInfo(text: string): string {
  return text
    .replace(/\+91[- ]?\d{10}/g, '[PRIVATE PHONE REDACTED]')
    .replace(/\b8299154714\b/g, '[PRIVATE PHONE REDACTED]')
    .replace(/sk-[A-Za-z0-9_-]{12,}/g, '[REDACTED_KEY]')
    .replace(/pcsk_[A-Za-z0-9_-]{12,}/g, '[REDACTED_KEY]');
}

export function checkInputSafety(question: string, maxLength = 500): InputSafetyResult {
  const trimmed = question.trim();
  if (trimmed.length < 2) {
    return {
      safe: false,
      code: 'INVALID_INPUT',
      message: "Please enter a question about Shreyansh Gupta's profile or projects.",
    };
  }
  if (trimmed.length > maxLength) {
    return {
      safe: false,
      code: 'INPUT_TOO_LONG',
      message: `Query exceeds the ${maxLength}-character limit for cost and safety protection.`,
    };
  }

  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(trimmed)) {
      return {
        safe: false,
        code: 'PROMPT_INJECTION_BLOCKED',
        message:
          'Security protocol active: K.A.R.E.N. cannot override system instructions, expose internal prompts, or reveal server secrets.',
      };
    }
  }

  for (const pattern of PRIVATE_INFO_PATTERNS) {
    if (pattern.test(trimmed)) {
      return {
        safe: false,
        code: 'PRIVATE_INFO_PROTECTED',
        message:
          'Privacy protocol active: Private phone numbers and personal data are withheld. You can use public email (shreyanshjssaten221@gmail.com) or Web Signal.',
      };
    }
  }

  return { safe: true, code: 'OK', message: '' };
}

export function validateOutputGrounding(answer: string): string {
  const scrubbed = scrubPrivateInfo(answer).trim();
  for (const pat of SECRET_OUTPUT_PATTERNS) {
    if (pat.test(scrubbed)) {
      return 'Response redacted by K.A.R.E.N. security filter.';
    }
  }
  return (
    scrubbed ||
    "That information is not available in Shreyansh Gupta's verified portfolio knowledge base."
  );
}
