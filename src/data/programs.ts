export interface ExperienceProgram {
  id: string;
  name?: string | null;
  duration?: string | null;
  pricePerPerson?: number | null;
  included?: string | null;
  isExample?: boolean;
}

export interface FormattedValue {
  text: string;
  isMissing: boolean;
}

export const MISSING_VALUE_TEXT = '[입력 필요]';
export const EMPTY_PROGRAMS_MESSAGE = '아직 등록된 체험이 없어요.';
export const PRICING_GUIDE_TEXT =
  '1명 추가 시 해당 프로그램의 1인 가격의 50%가 추가돼요. 2인 가격은 두 사람의 총액이에요.';

export const ADDITIONAL_PERSON_RATE: number | null = 0.5;

export const COMPARISON_LABELS = {
  program: '프로그램',
  duration: '소요 시간',
  pricePerPerson: '1인 가격',
  twoPersonTotal: '2인 총액',
  included: '포함 내용',
} as const;

export const EXPERIENCE_PROGRAMS: ExperienceProgram[] = [
  {
    id: 'healing-program',
    name: '힐링 프로그램',
    duration: '1시간',
    pricePerPerson: 50000,
    included: '마음쉼 공간과 제공되는 프로그램을 이용해요.',
    isExample: true,
  },
  {
    id: 'counselor-activity',
    name: '상담자와 함께하는 활동',
    duration: '1시간',
    pricePerPerson: 100000,
    included: '상담자와 함께 활동해요.',
    isExample: true,
  },
];

export function formatTextField(value?: string | null): FormattedValue {
  if (typeof value !== 'string' || value.trim().length === 0) {
    return { text: MISSING_VALUE_TEXT, isMissing: true };
  }
  return { text: value.trim(), isMissing: false };
}

export function calculateTwoPersonTotal(
  pricePerPerson?: number | null,
  additionalRate: number | null = ADDITIONAL_PERSON_RATE,
): number | null {
  if (
    typeof pricePerPerson !== 'number' ||
    !Number.isFinite(pricePerPerson) ||
    pricePerPerson < 0
  ) {
    return null;
  }
  if (
    typeof additionalRate !== 'number' ||
    !Number.isFinite(additionalRate) ||
    additionalRate < 0
  ) {
    return null;
  }
  return Math.round(pricePerPerson + pricePerPerson * additionalRate);
}

export function formatPriceField(
  amount?: number | null,
  isExample = true,
): FormattedValue {
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount < 0) {
    return { text: MISSING_VALUE_TEXT, isMissing: true };
  }
  const formatted = `${amount.toLocaleString('ko-KR')}원`;
  return {
    text: isExample ? `${formatted} (예시)` : formatted,
    isMissing: false,
  };
}

export interface ContactChannels {
  kakaoChatUrl?: string | null;
  phoneNumber?: string | null;
}

export const CONTACT_CHANNELS: ContactChannels = {
  kakaoChatUrl: null,
  phoneNumber: null,
};

export function formatKakaoHref(url?: string | null): string | null {
  if (typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!/^https?:\/\//i.test(trimmed)) return null;
  return trimmed;
}

export function formatPhoneHref(phone?: string | null): string | null {
  if (typeof phone !== 'string') return null;
  const cleaned = phone.replace(/[^\d+]/g, '');
  if (cleaned.length < 7) return null;
  return `tel:${cleaned}`;
}
