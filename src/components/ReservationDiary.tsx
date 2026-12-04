import {
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  ADDITIONAL_PERSON_RATE,
  CONTACT_CHANNELS,
  EXPERIENCE_PROGRAMS,
  calculateTwoPersonTotal,
  formatKakaoHref,
  formatPhoneHref,
  formatPriceField,
  formatTextField,
} from '../data/programs';

interface TimeSlotOption {
  id: string;
  hour: number;
  label: string;
  period: '오전' | '오후';
}

const WEEKDAY_LABELS = ['일', '월', '화', '수', '목', '금', '토'] as const;

const TIME_SLOTS: TimeSlotOption[] = [
  { id: '10:00', hour: 10, label: '10:00', period: '오전' },
  { id: '11:00', hour: 11, label: '11:00', period: '오전' },
  { id: '13:00', hour: 13, label: '13:00', period: '오후' },
  { id: '14:00', hour: 14, label: '14:00', period: '오후' },
  { id: '15:00', hour: 15, label: '15:00', period: '오후' },
  { id: '16:00', hour: 16, label: '16:00', period: '오후' },
  { id: '17:00', hour: 17, label: '17:00', period: '오후' },
  { id: '18:00', hour: 18, label: '18:00', period: '오후' },
  { id: '19:00', hour: 19, label: '19:00', period: '오후' },
];

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseDateKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function formatKoreanDate(dateKey: string): string {
  const date = parseDateKey(dateKey);
  const weekday = WEEKDAY_LABELS[date.getDay()];
  return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일 (${weekday})`;
}

function getInitialBookingSelection(): { dateKey: string; timeId: string | null } {
  const now = new Date();
  const today = startOfDay(now);
  const availableToday = TIME_SLOTS.filter((slot) => slot.hour > now.getHours());

  if (availableToday.length > 0) {
    return {
      dateKey: toDateKey(today),
      timeId: availableToday[0].id,
    };
  }

  const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  return {
    dateKey: toDateKey(tomorrow),
    timeId: TIME_SLOTS[0].id,
  };
}

export function ReservationDiary() {
  const initialSelection = useMemo(() => getInitialBookingSelection(), []);
  const initialDate = useMemo(
    () => parseDateKey(initialSelection.dateKey),
    [initialSelection.dateKey],
  );

  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState(initialSelection.dateKey);
  const [selectedTimeId, setSelectedTimeId] = useState<string | null>(
    initialSelection.timeId,
  );
  const [selectedProgramId, setSelectedProgramId] = useState<string>(
    EXPERIENCE_PROGRAMS[0]?.id ?? '',
  );
  const [guestCount, setGuestCount] = useState<1 | 2>(1);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const now = new Date();
  const today = startOfDay(now);
  const todayKey = toDateKey(today);
  const currentMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const viewMonthStart = new Date(viewYear, viewMonth, 1);
  const canGoPrevMonth = viewMonthStart.getTime() > currentMonthStart.getTime();

  const kakaoHref = formatKakaoHref(CONTACT_CHANNELS.kakaoChatUrl);
  const phoneDisplay = formatTextField(CONTACT_CHANNELS.phoneNumber);
  const phoneHref = formatPhoneHref(CONTACT_CHANNELS.phoneNumber);

  const calendarCells = useMemo(() => {
    const firstDayWeekday = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{ date: Date; key: string } | null> = [];

    for (let i = 0; i < firstDayWeekday; i += 1) {
      cells.push(null);
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      const date = new Date(viewYear, viewMonth, day);
      cells.push({ date, key: toDateKey(date) });
    }

    const remainder = cells.length % 7;
    if (remainder !== 0) {
      for (let i = 0; i < 7 - remainder; i += 1) {
        cells.push(null);
      }
    }

    return cells;
  }, [viewYear, viewMonth]);

  const isSelectedDateToday = selectedDateKey === todayKey;

  const isSlotDisabled = (slot: TimeSlotOption) => {
    if (!isSelectedDateToday) return false;
    return slot.hour <= now.getHours();
  };

  const selectedTimeSlot =
    TIME_SLOTS.find((slot) => slot.id === selectedTimeId) ?? null;

  const selectedProgram =
    EXPERIENCE_PROGRAMS.find((program) => program.id === selectedProgramId) ??
    EXPERIENCE_PROGRAMS[0];

  const selectedPrice = useMemo(() => {
    if (!selectedProgram) return null;
    const isExample = selectedProgram.isExample ?? true;
    const rawAmount =
      guestCount === 1
        ? selectedProgram.pricePerPerson
        : calculateTwoPersonTotal(
            selectedProgram.pricePerPerson,
            ADDITIONAL_PERSON_RATE,
          );
    return formatPriceField(rawAmount, isExample);
  }, [selectedProgram, guestCount]);

  const handlePrevMonth = () => {
    if (!canGoPrevMonth) return;
    const prev = new Date(viewYear, viewMonth - 1, 1);
    setViewYear(prev.getFullYear());
    setViewMonth(prev.getMonth());
  };

  const handleNextMonth = () => {
    const next = new Date(viewYear, viewMonth + 1, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const handleSelectDate = (dateKey: string) => {
    setSelectedDateKey(dateKey);
    if (dateKey === todayKey && selectedTimeId) {
      const currentSlot = TIME_SLOTS.find((slot) => slot.id === selectedTimeId);
      if (currentSlot && currentSlot.hour <= now.getHours()) {
        const nextOpen = TIME_SLOTS.find((slot) => slot.hour > now.getHours());
        setSelectedTimeId(nextOpen ? nextOpen.id : null);
      }
    } else if (!selectedTimeId) {
      setSelectedTimeId(TIME_SLOTS[0].id);
    }
    setCopiedSummary(false);
  };

  const handleCopyBookingSummary = async () => {
    const programName = formatTextField(selectedProgram?.name).text;
    const dateLabel = formatKoreanDate(selectedDateKey);
    const timeLabel = selectedTimeSlot
      ? `${selectedTimeSlot.period} ${selectedTimeSlot.label}`
      : '시간 미정';
    const priceLabel = selectedPrice ? selectedPrice.text : '[입력 필요]';

    const lines = [
      '[마음쉼 체험 상담 예약 문의]',
      `- 프로그램: ${programName}`,
      `- 예약 날짜: ${dateLabel}`,
      `- 예약 시간: ${timeLabel}`,
      `- 참여 인원: ${guestCount}인 (${priceLabel})`,
    ];

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedSummary(true);
      window.setTimeout(() => {
        setCopiedSummary(false);
      }, 2400);
    } catch {
      setCopiedSummary(false);
    }
  };

  const morningSlots = TIME_SLOTS.filter((slot) => slot.period === '오전');
  const afternoonSlots = TIME_SLOTS.filter((slot) => slot.period === '오후');

  return (
    <div
      id="consultation-inquiry-panel"
      className="mt-3 rounded-2xl bg-white border border-[#EAE0D5] p-4 sm:p-6 shadow-[0_2px_14px_rgba(68,48,32,0.05)]"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-[#F0E7DC]">
        <div>
          <h2 className="text-[16px] sm:text-[17px] font-bold text-[#2B2520] tracking-tight">
            상담 예약 다이어리
          </h2>
          <p className="mt-0.5 text-[13px] text-[#6B5E53]">
            원하시는 날짜와 시간, 프로그램을 고른 뒤 문의를 이어가 보세요.
          </p>
        </div>
      </div>

      {EXPERIENCE_PROGRAMS.length > 0 && (
        <div className="mt-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <span className="text-[13px] font-semibold text-[#5C5046]">
              체험 및 인원 선택
            </span>
            <div className="inline-flex rounded-xl border border-[#EAE0D5] bg-[#FCF8F2] p-1 self-start sm:self-auto">
              {([1, 2] as const).map((count) => {
                const active = guestCount === count;
                return (
                  <button
                    key={count}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setGuestCount(count);
                      setCopiedSummary(false);
                    }}
                    className={`min-h-[38px] px-3.5 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer touch-manipulation ${
                      active
                        ? 'bg-[#B95329] text-white'
                        : 'text-[#5C5046] hover:text-[#2B2520]'
                    }`}
                  >
                    {count}인
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {EXPERIENCE_PROGRAMS.map((program) => {
              const active = selectedProgram?.id === program.id;
              const nameText = formatTextField(program.name).text;
              const durationText = formatTextField(program.duration).text;
              const isExample = program.isExample ?? true;
              const amount =
                guestCount === 1
                  ? program.pricePerPerson
                  : calculateTwoPersonTotal(
                      program.pricePerPerson,
                      ADDITIONAL_PERSON_RATE,
                    );
              const priceText = formatPriceField(amount, isExample).text;

              return (
                <button
                  key={program.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setSelectedProgramId(program.id);
                    setCopiedSummary(false);
                  }}
                  className={`flex flex-col items-start text-left rounded-xl border px-3.5 py-3 min-h-[44px] transition-colors cursor-pointer touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B95329] ${
                    active
                      ? 'border-[#B95329] bg-[#FDECE2]/65 ring-1 ring-[#B95329]/30'
                      : 'border-[#EAE0D5] bg-[#FCF8F2] hover:bg-[#F7F1E7]'
                  }`}
                >
                  <span className="text-[14px] font-semibold text-[#2B2520] leading-snug">
                    {nameText}
                  </span>
                  <span className="mt-1 text-[12px] text-[#6B5E53] tabular-nums">
                    {durationText} · {guestCount}인 {priceText}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="mt-5 grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 날짜 선택 캘린더 다이어리 */}
        <div className="rounded-xl border border-[#EAE0D5] bg-[#FCF8F2] p-3.5 sm:p-4">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2 text-[14px] sm:text-[15px] font-bold text-[#2B2520]">
              <Calendar className="w-4 h-4 text-[#B95329] shrink-0" aria-hidden="true" />
              <span>
                {viewYear}년 {viewMonth + 1}월
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handlePrevMonth}
                disabled={!canGoPrevMonth}
                aria-label="이전 달"
                className={`inline-flex items-center justify-center w-10 h-10 rounded-lg border transition-colors touch-manipulation ${
                  canGoPrevMonth
                    ? 'border-[#EAE0D5] bg-white hover:bg-[#F7F1E7] text-[#2B2520] cursor-pointer'
                    : 'border-transparent bg-transparent text-[#C7BBB0] cursor-not-allowed'
                }`}
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                aria-label="다음 달"
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#EAE0D5] bg-white hover:bg-[#F7F1E7] text-[#2B2520] cursor-pointer transition-colors touch-manipulation"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
            {WEEKDAY_LABELS.map((day, index) => (
              <div
                key={day}
                className={`py-1 text-[12px] font-semibold ${
                  index === 0
                    ? 'text-[#B95329]'
                    : index === 6
                      ? 'text-[#4B647A]'
                      : 'text-[#6B5E53]'
                }`}
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {calendarCells.map((cell, index) => {
              if (!cell) {
                return <div key={`empty-${index}`} className="h-10 sm:h-11" />;
              }

              const isPast = cell.date.getTime() < today.getTime();
              const isToday = cell.key === todayKey;
              const isSelected = cell.key === selectedDateKey;
              const weekday = cell.date.getDay();

              return (
                <button
                  key={cell.key}
                  type="button"
                  disabled={isPast}
                  aria-pressed={isSelected}
                  aria-label={`${formatKoreanDate(cell.key)}${isToday ? ' 오늘' : ''}`}
                  onClick={() => handleSelectDate(cell.key)}
                  className={`h-10 sm:h-11 w-full rounded-lg text-[13px] sm:text-[14px] tabular-nums flex flex-col items-center justify-center transition-colors touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#B95329] ${
                    isPast
                      ? 'text-[#C8BDB2] cursor-not-allowed'
                      : isSelected
                        ? 'bg-[#B95329] text-white font-bold shadow-xs cursor-pointer'
                        : isToday
                          ? 'bg-white border border-[#E68A5C] text-[#2B2520] font-semibold hover:bg-[#FDECE2]/50 cursor-pointer'
                          : weekday === 0
                            ? 'bg-white/70 hover:bg-white text-[#B95329] font-medium cursor-pointer'
                            : weekday === 6
                              ? 'bg-white/70 hover:bg-white text-[#4B647A] font-medium cursor-pointer'
                              : 'bg-white/70 hover:bg-white text-[#2B2520] font-medium cursor-pointer'
                  }`}
                >
                  <span>{cell.date.getDate()}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 시간 선택 */}
        <div className="rounded-xl border border-[#EAE0D5] bg-[#FCF8F2] p-3.5 sm:p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-[14px] sm:text-[15px] font-bold text-[#2B2520] mb-3">
              <Clock className="w-4 h-4 text-[#B95329] shrink-0" aria-hidden="true" />
              <span>시간 선택</span>
            </div>

            <div className="space-y-3.5">
              <div>
                <p className="text-[12px] font-semibold text-[#6B5E53] mb-2">오전</p>
                <div className="grid grid-cols-3 gap-2">
                  {morningSlots.map((slot) => {
                    const disabled = isSlotDisabled(slot);
                    const selected = selectedTimeId === slot.id && !disabled;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        disabled={disabled}
                        aria-pressed={selected}
                        onClick={() => {
                          setSelectedTimeId(slot.id);
                          setCopiedSummary(false);
                        }}
                        className={`min-h-[44px] rounded-xl border text-[13px] sm:text-[14px] font-semibold tabular-nums transition-colors touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B95329] ${
                          disabled
                            ? 'border-[#EDE4DA] bg-[#F5EFE7] text-[#BDB1A6] cursor-not-allowed'
                            : selected
                              ? 'border-[#B95329] bg-[#B95329] text-white cursor-pointer'
                              : 'border-[#EAE0D5] bg-white hover:bg-[#F7F1E7] text-[#2B2520] cursor-pointer'
                        }`}
                      >
                        {slot.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-[12px] font-semibold text-[#6B5E53] mb-2">오후</p>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {afternoonSlots.map((slot) => {
                    const disabled = isSlotDisabled(slot);
                    const selected = selectedTimeId === slot.id && !disabled;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        disabled={disabled}
                        aria-pressed={selected}
                        onClick={() => {
                          setSelectedTimeId(slot.id);
                          setCopiedSummary(false);
                        }}
                        className={`min-h-[44px] rounded-xl border text-[13px] sm:text-[14px] font-semibold tabular-nums transition-colors touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B95329] ${
                          disabled
                            ? 'border-[#EDE4DA] bg-[#F5EFE7] text-[#BDB1A6] cursor-not-allowed'
                            : selected
                              ? 'border-[#B95329] bg-[#B95329] text-white cursor-pointer'
                              : 'border-[#EAE0D5] bg-white hover:bg-[#F7F1E7] text-[#2B2520] cursor-pointer'
                        }`}
                      >
                        {slot.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {isSelectedDateToday &&
            TIME_SLOTS.every((slot) => isSlotDisabled(slot)) && (
              <p className="mt-3 text-[12px] text-[#A14D2E]">
                오늘 예약 가능한 시간이 모두 지났어요. 다른 날짜를 선택해 주세요.
              </p>
            )}
        </div>
      </div>

      {/* 선택한 예약 일정 요약 및 복사 */}
      <div className="mt-4 rounded-xl border border-[#F5D4C1] bg-[#FDECE2]/70 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12px] font-semibold text-[#8A4424]">선택한 예약 일정</p>
          <p className="mt-0.5 text-[14px] sm:text-[15px] font-bold text-[#2B2520] break-words">
            {formatKoreanDate(selectedDateKey)}
            {selectedTimeSlot
              ? ` · ${selectedTimeSlot.period} ${selectedTimeSlot.label}`
              : ' · 시간을 선택해 주세요'}
          </p>
          {selectedProgram && (
            <p className="mt-0.5 text-[13px] text-[#574C43]">
              {formatTextField(selectedProgram.name).text} · {guestCount}인
              {selectedPrice ? ` (${selectedPrice.text})` : ''}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => void handleCopyBookingSummary()}
          disabled={!selectedTimeSlot}
          className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-xl text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 touch-manipulation ${
            !selectedTimeSlot
              ? 'bg-[#EAE0D5] text-[#8E8074] cursor-not-allowed'
              : copiedSummary
                ? 'bg-[#3E6B48] text-white cursor-pointer'
                : 'bg-white border border-[#E6B89E] hover:bg-[#FCF8F2] text-[#8A3B1B] cursor-pointer'
          }`}
        >
          {copiedSummary ? (
            <>
              <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>일정 복사됨</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>예약 일정 복사</span>
            </>
          )}
        </button>
      </div>

      {/* 카카오톡 / 전화 상담 연결 */}
      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {kakaoHref ? (
          <a
            href={kakaoHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between gap-3 rounded-xl border border-[#EAE0D5] bg-[#FCF8F2] hover:bg-[#F7F1E7] px-4 py-3.5 min-h-[48px] transition-colors touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B95329]"
          >
            <span className="flex items-center gap-2.5 text-[14px] sm:text-[15px] font-semibold text-[#2B2520]">
              <MessageCircle className="w-4 h-4 text-[#B95329] shrink-0" aria-hidden="true" />
              <span>카카오톡 상담 예약</span>
            </span>
            <span className="text-[13px] font-medium text-[#B95329] whitespace-nowrap shrink-0">
              연결하기
            </span>
          </a>
        ) : (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#EAE0D5] bg-[#FCF8F2] px-4 py-3.5 min-h-[48px]">
            <span className="flex items-center gap-2.5 text-[14px] sm:text-[15px] font-semibold text-[#2B2520]">
              <MessageCircle className="w-4 h-4 text-[#786A5E] shrink-0" aria-hidden="true" />
              <span>카카오톡 상담 예약</span>
            </span>
            <span className="text-[13px] sm:text-[14px] text-[#A14D2E] whitespace-nowrap shrink-0">
              {formatTextField(CONTACT_CHANNELS.kakaoChatUrl).text}
            </span>
          </div>
        )}

        {phoneHref ? (
          <a
            href={phoneHref}
            className="flex items-center justify-between gap-3 rounded-xl border border-[#EAE0D5] bg-[#FCF8F2] hover:bg-[#F7F1E7] px-4 py-3.5 min-h-[48px] transition-colors touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B95329]"
          >
            <span className="flex items-center gap-2.5 text-[14px] sm:text-[15px] font-semibold text-[#2B2520]">
              <Phone className="w-4 h-4 text-[#B95329] shrink-0" aria-hidden="true" />
              <span>전화 연결</span>
            </span>
            <span className="text-[14px] font-semibold text-[#B95329] tabular-nums whitespace-nowrap shrink-0">
              {phoneDisplay.text}
            </span>
          </a>
        ) : (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#EAE0D5] bg-[#FCF8F2] px-4 py-3.5 min-h-[48px]">
            <span className="flex items-center gap-2.5 text-[14px] sm:text-[15px] font-semibold text-[#2B2520]">
              <Phone className="w-4 h-4 text-[#786A5E] shrink-0" aria-hidden="true" />
              <span>전화 연결</span>
            </span>
            <span className="text-[13px] sm:text-[14px] text-[#A14D2E] whitespace-nowrap shrink-0">
              {phoneDisplay.text}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
