import { Volume2, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { FourSeasonsGallery } from './components/FourSeasonsGallery';
import {
  ADDITIONAL_PERSON_RATE,
  COMPARISON_LABELS,
  EMPTY_PROGRAMS_MESSAGE,
  EXPERIENCE_PROGRAMS,
  PRICING_GUIDE_TEXT,
  calculateTwoPersonTotal,
  formatPriceField,
  formatTextField,
  type ExperienceProgram,
} from './data/programs';
import { AmbientMusicPlayer } from './utils/ambientMusicPlayer';
import { QuietCelloPlayer } from './utils/celloPlayer';

interface FormattedProgramRow {
  id: string;
  name: ReturnType<typeof formatTextField>;
  duration: ReturnType<typeof formatTextField>;
  pricePerPerson: ReturnType<typeof formatPriceField>;
  twoPersonTotal: ReturnType<typeof formatPriceField>;
  included: ReturnType<typeof formatTextField>;
}

interface TopicPhoto {
  id: string;
  label: string;
  src: string;
  alt: string;
  objectPositionClass: string;
}

const TOP_TOPIC_PHOTOS: TopicPhoto[] = [
  {
    id: 'career',
    label: '진로상담',
    src: '/assets/aistudio/1_____6ef5ffbf.jfif',
    alt: '진로상담 분위기를 담은 학생의 모습',
    objectPositionClass: 'object-[50%_20%]',
  },
  {
    id: 'friendship',
    label: '친구관계',
    src: '/assets/aistudio/_____2026-10-02_115425_71101f60.png',
    alt: '친구관계 상담을 떠올리게 하는 가을 벤치의 모습',
    objectPositionClass: 'object-[42%_28%]',
  },
  {
    id: 'family',
    label: '가족상담',
    src: '/assets/aistudio/5_____44803d34.jfif',
    alt: '가족상담 대화를 나누는 따뜻한 모습',
    objectPositionClass: 'object-[50%_22%]',
  },
];

const HERO_TAGLINE = '마음 쉼 카페가 여유를 함께 만듭니다';
const HERO_TAGLINE_CHARS = Array.from(HERO_TAGLINE);
const TYPING_INTERVAL_MS = 120;
const TYPING_PAUSE_MS = 2000;
const BGM_AUDIO_SRC =
  '/assets/aistudio/____________Felt_Piano_Accompaniment___1__20cc7326.mp3';
const DEFAULT_BGM_VOLUME = 0.35;
const CONSULTATION_FORM_URL = 'https://forms.gle/yPageumVAeWUqeqM6';

function buildProgramRow(program: ExperienceProgram): FormattedProgramRow {
  const isExample = program.isExample ?? true;
  const totalAmount = calculateTwoPersonTotal(
    program.pricePerPerson,
    ADDITIONAL_PERSON_RATE,
  );

  return {
    id: program.id,
    name: formatTextField(program.name),
    duration: formatTextField(program.duration),
    pricePerPerson: formatPriceField(program.pricePerPerson, isExample),
    twoPersonTotal: formatPriceField(totalAmount, isExample),
    included: formatTextField(program.included),
  };
}

export default function App() {
  const [bottomImageFailed, setBottomImageFailed] = useState(false);
  const [bottomVideoFailed, setBottomVideoFailed] = useState(false);
  const [bottomScene, setBottomScene] = useState<'room' | 'window'>('room');
  const [failedTopImages, setFailedTopImages] = useState<Record<string, boolean>>({});
  const [isCelloPlaying, setIsCelloPlaying] = useState(false);
  const [activeTopicMusicId, setActiveTopicMusicId] = useState<string | null>(null);
  const [typedCharCount, setTypedCharCount] = useState(0);
  const [isBgmPlaying, setIsBgmPlaying] = useState(false);
  const [bgmVolume, setBgmVolume] = useState(DEFAULT_BGM_VOLUME);
  const [bgmAwaitingGesture, setBgmAwaitingGesture] = useState(false);
  const [bgmLoadError, setBgmLoadError] = useState(false);
  const celloPlayerRef = useRef<QuietCelloPlayer | null>(null);
  const ambientPlayerRef = useRef<AmbientMusicPlayer | null>(null);
  const headerVideoRef = useRef<HTMLVideoElement | null>(null);
  const bottomVideoRef = useRef<HTMLVideoElement | null>(null);
  const bgmAudioRef = useRef<HTMLAudioElement | null>(null);
  const bgmDesiredRef = useRef(true);
  const bgmVolumeRef = useRef(DEFAULT_BGM_VOLUME);
  const isAttemptingBgmRef = useRef(false);
  const rows = EXPERIENCE_PROGRAMS.map(buildProgramRow);

  const applySlowPlayback = () => {
    const video = headerVideoRef.current;
    if (!video) return;
    const targetRate = 1 / 3;
    video.defaultMuted = true;
    video.muted = true;
    video.defaultPlaybackRate = targetRate;
    video.playbackRate = targetRate;
  };

  const attemptPlayBgm = async () => {
    const audio = bgmAudioRef.current;
    if (!audio || !bgmDesiredRef.current || isAttemptingBgmRef.current) return;

    isAttemptingBgmRef.current = true;
    audio.volume = bgmVolumeRef.current;
    audio.muted = bgmVolumeRef.current === 0;

    try {
      await audio.play();
      setIsBgmPlaying(true);
      setBgmAwaitingGesture(false);
      setBgmLoadError(false);
    } catch {
      setIsBgmPlaying(false);
      if (bgmDesiredRef.current) {
        setBgmAwaitingGesture(true);
      }
    } finally {
      isAttemptingBgmRef.current = false;
    }
  };

  useEffect(() => {
    applySlowPlayback();
    void attemptPlayBgm();

    const origin = window.location.origin;
    const currentUrl = `${origin}${window.location.pathname}`;
    const ogImageUrl = `${origin}/og-image.jpg`;

    let ogUrlMeta = document.querySelector('meta[property="og:url"]');
    if (!ogUrlMeta) {
      ogUrlMeta = document.createElement('meta');
      ogUrlMeta.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrlMeta);
    }
    ogUrlMeta.setAttribute('content', currentUrl);

    document.querySelector('meta[property="og:image"]')?.setAttribute('content', ogImageUrl);
    document.querySelector('meta[property="og:image:secure_url"]')?.setAttribute('content', ogImageUrl);
    document.querySelector('meta[name="twitter:image"]')?.setAttribute('content', ogImageUrl);

    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', currentUrl);

    const bgmAudio = bgmAudioRef.current;

    return () => {
      celloPlayerRef.current?.stop();
      ambientPlayerRef.current?.stop();
      bgmAudio?.pause();
    };
  }, []);

  useEffect(() => {
    if (!bgmAwaitingGesture) {
      return;
    }

    const handleFirstInteraction = (event: Event) => {
      if (!bgmDesiredRef.current) return;
      if (
        event.target instanceof Element &&
        event.target.closest('[data-bgm-skip-unlock="true"]')
      ) {
        return;
      }
      void attemptPlayBgm();
    };

    window.addEventListener('click', handleFirstInteraction, { passive: true });
    window.addEventListener('touchend', handleFirstInteraction, { passive: true });
    window.addEventListener('keydown', handleFirstInteraction, { passive: true });

    return () => {
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('touchend', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };
  }, [bgmAwaitingGesture]);

  useEffect(() => {
    if (bottomVideoFailed) {
      return;
    }

    if (bottomScene === 'room') {
      const timer = window.setTimeout(() => {
        const video = bottomVideoRef.current;
        if (video) {
          video.defaultMuted = true;
          video.muted = true;
          video.currentTime = 0;
          void video.play().catch(() => {
            setBottomScene('room');
          });
        }
        setBottomScene('window');
      }, 6000);

      return () => window.clearTimeout(timer);
    }

    const fallbackTimer = window.setTimeout(() => {
      setBottomScene('room');
    }, 9500);

    return () => window.clearTimeout(fallbackTimer);
  }, [bottomScene, bottomVideoFailed]);

  useEffect(() => {
    if (typedCharCount < HERO_TAGLINE_CHARS.length) {
      const typingTimer = window.setTimeout(() => {
        setTypedCharCount((prev) => prev + 1);
      }, TYPING_INTERVAL_MS);
      return () => window.clearTimeout(typingTimer);
    }

    const pauseTimer = window.setTimeout(() => {
      setTypedCharCount(0);
    }, TYPING_PAUSE_MS);
    return () => window.clearTimeout(pauseTimer);
  }, [typedCharCount]);

  const typedTagline = HERO_TAGLINE_CHARS.slice(0, typedCharCount).join('');

  const pauseBgmForOtherAudio = () => {
    bgmDesiredRef.current = false;
    setBgmAwaitingGesture(false);
    const audio = bgmAudioRef.current;
    if (audio && !audio.paused) {
      audio.pause();
    }
    setIsBgmPlaying(false);
  };

  const handleToggleBgm = () => {
    const audio = bgmAudioRef.current;
    if (!audio) return;

    if (isBgmPlaying) {
      bgmDesiredRef.current = false;
      setBgmAwaitingGesture(false);
      audio.pause();
      setIsBgmPlaying(false);
      return;
    }

    if (ambientPlayerRef.current?.isPlaying()) {
      ambientPlayerRef.current.stop();
      setActiveTopicMusicId(null);
    }
    if (celloPlayerRef.current?.isPlaying()) {
      celloPlayerRef.current.stop();
      setIsCelloPlaying(false);
    }

    const nextVolume =
      bgmVolumeRef.current === 0 ? DEFAULT_BGM_VOLUME : bgmVolumeRef.current;
    if (nextVolume !== bgmVolumeRef.current) {
      bgmVolumeRef.current = nextVolume;
      setBgmVolume(nextVolume);
    }

    bgmDesiredRef.current = true;
    audio.volume = nextVolume;
    audio.muted = false;
    void audio
      .play()
      .then(() => {
        setIsBgmPlaying(true);
        setBgmAwaitingGesture(false);
      })
      .catch(() => {
        setIsBgmPlaying(false);
      });
  };

  const handleBgmVolumeChange = (nextVolume: number) => {
    const clamped = Math.min(1, Math.max(0, nextVolume));
    bgmVolumeRef.current = clamped;
    setBgmVolume(clamped);

    const audio = bgmAudioRef.current;
    if (!audio) return;

    audio.volume = clamped;
    audio.muted = clamped === 0;

    if (clamped > 0 && bgmDesiredRef.current && audio.paused) {
      if (ambientPlayerRef.current?.isPlaying()) {
        ambientPlayerRef.current.stop();
        setActiveTopicMusicId(null);
      }
      if (celloPlayerRef.current?.isPlaying()) {
        celloPlayerRef.current.stop();
        setIsCelloPlaying(false);
      }
      void audio
        .play()
        .then(() => {
          setIsBgmPlaying(true);
          setBgmAwaitingGesture(false);
        })
        .catch(() => {
          setIsBgmPlaying(false);
        });
    }
  };

  const handleToggleTopicMusic = (topicId: string) => {
    if (!ambientPlayerRef.current) {
      ambientPlayerRef.current = new AmbientMusicPlayer();
    }

    if (ambientPlayerRef.current.isPlaying()) {
      ambientPlayerRef.current.stop();
      setActiveTopicMusicId(null);
      return;
    }

    pauseBgmForOtherAudio();

    if (celloPlayerRef.current?.isPlaying()) {
      celloPlayerRef.current.stop();
      setIsCelloPlaying(false);
    }

    ambientPlayerRef.current.start();
    setActiveTopicMusicId(topicId);
  };

  const handleTopicKeyDown = (
    event: KeyboardEvent<HTMLElement>,
    topicId: string,
  ) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleToggleTopicMusic(topicId);
    }
  };

  const handleToggleCello = () => {
    if (!celloPlayerRef.current) {
      celloPlayerRef.current = new QuietCelloPlayer();
    }

    if (celloPlayerRef.current.isPlaying()) {
      celloPlayerRef.current.stop();
      setIsCelloPlaying(false);
      return;
    }

    pauseBgmForOtherAudio();

    if (ambientPlayerRef.current?.isPlaying()) {
      ambientPlayerRef.current.stop();
      setActiveTopicMusicId(null);
    }

    celloPlayerRef.current.start(() => {
      setIsCelloPlaying(false);
    });
    setIsCelloPlaying(true);
  };

  const handleFigureKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleToggleCello();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FCF8F2] text-[#2B2520] overflow-x-hidden">
      <div className="h-1.5 w-full bg-[#E68A5C]" aria-hidden="true" />

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-10 sm:pt-12 sm:pb-14">
        <header className="mb-8 sm:mb-10 flex items-start sm:items-center justify-between gap-3.5 sm:gap-8">
          <div className="flex-1 min-w-0">
            <h1 className="text-[22px] sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#ac18ac] leading-snug [text-wrap:balance]">
              마음쉼 체험 비교
            </h1>
            <p
              aria-label={HERO_TAGLINE}
              className="mt-2 sm:mt-2.5 grid text-[15px] sm:text-lg font-semibold leading-relaxed text-[#5C4636] max-w-2xl"
            >
              <span
                aria-hidden="true"
                className="invisible select-none pointer-events-none col-start-1 row-start-1"
              >
                {HERO_TAGLINE}
                <span className="inline-block ml-0.5 font-normal">|</span>
              </span>
              <span aria-hidden="true" className="col-start-1 row-start-1">
                {typedTagline}
                <span className="animate-typing-cursor inline-block ml-0.5 font-normal text-[#B95329]">
                  |
                </span>
              </span>
            </p>
            <p className="mt-1.5 sm:mt-2 text-[14px] sm:text-base leading-relaxed text-[#574C43] max-w-2xl">
              체험마다 무엇을 하는지, 얼마나 걸리는지, 비용은 얼마인지 한눈에 살펴보세요.
            </p>
            <div className="mt-4 sm:mt-5 h-0.5 w-12 bg-[#E68A5C]" aria-hidden="true" />
          </div>

          <div className="shrink-0 w-20 sm:w-28 md:w-32 aspect-[9/16] rounded-2xl overflow-hidden border border-[#EAE0D5] bg-[#F7F1E7] shadow-[0_4px_14px_rgba(68,48,32,0.06)]">
            <video
              ref={headerVideoRef}
              src="/assets/aistudio/Counseling_room_video_animation_20261024142813_fa7042ba.mp4"
              aria-label="마음쉼 상담 공간 분위기 영상"
              autoPlay
              loop
              muted
              playsInline
              onLoadedMetadata={applySlowPlayback}
              onCanPlay={applySlowPlayback}
              onPlay={applySlowPlayback}
              className="w-full h-full object-cover block"
            />
          </div>
        </header>

        <section aria-label="상담 주제 안내" className="mb-8 sm:mb-10">
          <div className="grid grid-cols-3 gap-2.5 sm:gap-5">
            {TOP_TOPIC_PHOTOS.map((item, index) => {
              const isTopicPlaying = activeTopicMusicId === item.id;
              return (
                <figure
                  key={item.id}
                  data-bgm-skip-unlock="true"
                  role="button"
                  tabIndex={0}
                  aria-pressed={isTopicPlaying}
                  aria-label={
                    isTopicPlaying
                      ? `${item.label} 편안한 음악 재생 중, 다시 터치하면 멈춤`
                      : `${item.label} 사진, 터치하면 부드럽고 편안한 음악이 재생됩니다`
                  }
                  onClick={() => handleToggleTopicMusic(item.id)}
                  onKeyDown={(event) => handleTopicKeyDown(event, item.id)}
                  className={`rounded-xl sm:rounded-2xl overflow-hidden bg-white border transition-all duration-200 cursor-pointer select-none touch-manipulation [-webkit-tap-highlight-color:transparent] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E68A5C] shadow-[0_2px_10px_rgba(68,48,32,0.04)] ${
                    isTopicPlaying
                      ? 'border-[#E68A5C] ring-2 ring-[#E68A5C]/45'
                      : 'border-[#EAE0D5]'
                  }`}
                >
                  <div className="w-full aspect-[4/3] bg-[#F7F1E7] overflow-hidden">
                    {!failedTopImages[item.id] ? (
                      <img
                        src={item.src}
                        alt={item.alt}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedTopImages((prev) => ({
                            ...prev,
                            [item.id]: true,
                          }))
                        }
                        className={`w-full h-full object-cover ${item.objectPositionClass} block`}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center px-2 text-center text-xs text-[#786A5E]">
                        {item.label}
                      </div>
                    )}
                  </div>
                  <figcaption
                    className={`px-1.5 py-2 sm:px-4 sm:py-3 text-center text-[13px] sm:text-[15px] font-semibold tracking-tight ${
                      index === 0 ? 'text-[#1d29a3]' : 'text-[#2B2520]'
                    }`}
                  >
                    {item.label}
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </section>

        <section aria-label="체험 비교표">
          {rows.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#EAE0D5] px-5 py-12 text-center shadow-[0_2px_10px_rgba(68,48,32,0.03)]">
              <p className="text-[15px] sm:text-base font-medium text-[#574C43]">
                {EMPTY_PROGRAMS_MESSAGE}
              </p>
            </div>
          ) : (
            <>
              {/* 모바일(320px 이상 좁은 화면): 체험당 한 카드 세로 배치 + 카드마다 항목 이름 표시 */}
              <div className="md:hidden space-y-4">
                {rows.map((row, index) => (
                  <article
                    key={row.id}
                    className="rounded-2xl bg-white border border-[#EAE0D5] p-4 shadow-[0_2px_10px_rgba(68,48,32,0.04)]"
                  >
                    <dl className="divide-y divide-[#F3ECE3]">
                      <div className="pb-3 grid grid-cols-[5.25rem_minmax(0,1fr)] gap-x-3 items-baseline">
                        <dt className="text-[13px] font-medium text-[#6B5E53]">
                          {COMPARISON_LABELS.program}
                        </dt>
                        <dd
                          className={`min-w-0 break-words text-[16px] leading-snug ${
                            row.name.isMissing
                              ? 'font-normal text-[#A14D2E]'
                              : 'font-semibold text-[#2B2520]'
                          }`}
                        >
                          {row.name.text}
                        </dd>
                      </div>

                      <div className="py-3 grid grid-cols-[5.25rem_minmax(0,1fr)] gap-x-3 items-baseline">
                        <dt className="text-[13px] font-medium text-[#6B5E53]">
                          {COMPARISON_LABELS.duration}
                        </dt>
                        <dd
                          className={`min-w-0 break-words text-[15px] leading-snug ${
                            row.duration.isMissing
                              ? 'text-[#A14D2E]'
                              : 'text-[#2B2520]'
                          }`}
                        >
                          {row.duration.text}
                        </dd>
                      </div>

                      <div className="py-3 grid grid-cols-[5.25rem_minmax(0,1fr)] gap-x-3 items-baseline">
                        <dt className="text-[13px] font-medium text-[#6B5E53]">
                          {COMPARISON_LABELS.pricePerPerson}
                        </dt>
                        <dd
                          className={`min-w-0 break-words text-[15px] leading-snug tabular-nums ${
                            row.pricePerPerson.isMissing
                              ? 'font-normal text-[#A14D2E]'
                              : 'font-bold text-[#2B2520]'
                          }`}
                        >
                          {row.pricePerPerson.text}
                        </dd>
                      </div>

                      <div className="py-3 grid grid-cols-[5.25rem_minmax(0,1fr)] gap-x-3 items-baseline">
                        <dt className="text-[13px] font-medium text-[#6B5E53]">
                          {COMPARISON_LABELS.twoPersonTotal}
                        </dt>
                        <dd
                          className={`min-w-0 break-words text-[15px] leading-snug tabular-nums ${
                            row.twoPersonTotal.isMissing
                              ? 'font-normal text-[#A14D2E]'
                              : 'font-bold text-[#2B2520]'
                          }`}
                        >
                          {row.twoPersonTotal.text}
                        </dd>
                      </div>

                      <div className="pt-3 grid grid-cols-[5.25rem_minmax(0,1fr)] gap-x-3 items-baseline">
                        <dt className="text-[13px] font-medium text-[#6B5E53]">
                          {COMPARISON_LABELS.included}
                        </dt>
                        <dd
                          className={`min-w-0 break-words text-[15px] leading-relaxed ${
                            index === 0
                              ? 'text-[#c2691c]'
                              : index === 1
                                ? 'text-[#e0870e]'
                                : row.included.isMissing
                                  ? 'text-[#A14D2E]'
                                  : 'text-[#3A322B]'
                          }`}
                        >
                          {row.included.text}
                        </dd>
                      </div>
                    </dl>
                  </article>
                ))}
              </div>

              {/* 넓은 화면(태블릿·데스크톱): 체험당 한 행 표 */}
              <div className="hidden md:block rounded-2xl bg-white border border-[#EAE0D5] overflow-hidden shadow-[0_2px_14px_rgba(68,48,32,0.04)]">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="bg-[#F7F1E7] border-b border-[#EAE0D5]">
                      <th
                        scope="col"
                        className="w-[22%] px-6 py-4 text-[13px] font-semibold text-[#5C5046]"
                      >
                        {COMPARISON_LABELS.program}
                      </th>
                      <th
                        scope="col"
                        className="w-[12%] px-5 py-4 text-[13px] font-semibold text-[#5C5046]"
                      >
                        {COMPARISON_LABELS.duration}
                      </th>
                      <th
                        scope="col"
                        className="w-[18%] px-5 py-4 text-[13px] font-semibold text-[#5C5046]"
                      >
                        {COMPARISON_LABELS.pricePerPerson}
                      </th>
                      <th
                        scope="col"
                        className="w-[18%] px-5 py-4 text-[13px] font-semibold text-[#5C5046]"
                      >
                        {COMPARISON_LABELS.twoPersonTotal}
                      </th>
                      <th
                        scope="col"
                        className="w-[30%] px-6 py-4 text-[13px] font-semibold text-[#5C5046]"
                      >
                        {COMPARISON_LABELS.included}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0E7DC]">
                    {rows.map((row) => (
                      <tr key={row.id} className="bg-white">
                        <th
                          scope="row"
                          className={`px-6 py-5 align-top text-[15px] leading-relaxed ${
                            row.name.isMissing
                              ? 'font-normal text-[#A14D2E]'
                              : 'font-semibold text-[#2B2520]'
                          }`}
                        >
                          {row.name.text}
                        </th>
                        <td
                          className={`px-5 py-5 align-top text-[15px] leading-relaxed ${
                            row.duration.isMissing
                              ? 'text-[#A14D2E]'
                              : 'text-[#2B2520]'
                          }`}
                        >
                          {row.duration.text}
                        </td>
                        <td
                          className={`px-5 py-5 align-top text-[15px] leading-relaxed tabular-nums ${
                            row.pricePerPerson.isMissing
                              ? 'font-normal text-[#A14D2E]'
                              : 'font-bold text-[#2B2520]'
                          }`}
                        >
                          {row.pricePerPerson.text}
                        </td>
                        <td
                          className={`px-5 py-5 align-top text-[15px] leading-relaxed tabular-nums ${
                            row.twoPersonTotal.isMissing
                              ? 'font-normal text-[#A14D2E]'
                              : 'font-bold text-[#2B2520]'
                          }`}
                        >
                          {row.twoPersonTotal.text}
                        </td>
                        <td
                          className={`px-6 py-5 align-top text-[15px] leading-relaxed ${
                            row.included.isMissing
                              ? 'text-[#A14D2E]'
                              : 'text-[#3A322B]'
                          }`}
                        >
                          {row.included.text}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* 비교표 아래 가격 안내 영역에만 옅은 살구색 배경 적용 */}
          <aside
            aria-label="가격 안내"
            className="mt-5 sm:mt-6 rounded-xl bg-[#FDECE2] border border-[#F5D4C1] px-4 py-3.5 sm:px-5 sm:py-4"
          >
            <p className="text-[14px] sm:text-[15px] leading-relaxed text-[#3A2B22]">
              {PRICING_GUIDE_TEXT}
            </p>
          </aside>

          <div className="mt-5 sm:mt-6">
            <a
              href={CONSULTATION_FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center min-h-[44px] px-6 py-3 rounded-xl bg-[#B95329] hover:bg-[#A14621] active:scale-[0.99] text-white text-[15px] font-semibold tracking-tight shadow-sm transition-all duration-150 cursor-pointer touch-manipulation [-webkit-tap-highlight-color:transparent] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B95329]"
            >
              상담 예약 문의하기
            </a>
          </div>
        </section>

        <figure
          data-bgm-skip-unlock="true"
          role="button"
          tabIndex={0}
          aria-pressed={isCelloPlaying}
          aria-label={
            isCelloPlaying
              ? '조용한 첼로 연주 중, 터치하여 멈추기'
              : '힐링공간 영상, 터치하면 30초 분량의 조용한 첼로 연주곡이 나옵니다'
          }
          onClick={handleToggleCello}
          onKeyDown={handleFigureKeyDown}
          className="relative mt-6 sm:mt-8 rounded-2xl overflow-hidden border border-[#EAE0D5] bg-[#F7F1E7] shadow-[0_4px_14px_rgba(68,48,32,0.05)] cursor-pointer select-none touch-manipulation [-webkit-tap-highlight-color:transparent] transition-transform duration-200 active:scale-[0.995] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E68A5C]"
        >
          {!bottomImageFailed || !bottomVideoFailed ? (
            <div className="relative w-full aspect-[16/9] md:max-h-[420px] overflow-hidden bg-[#F7F1E7]">
              {!bottomImageFailed && (
                <img
                  src="/assets/aistudio/3_____1c0b6364.jfif"
                  alt="마음쉼 카페 상담 공간 전경"
                  referrerPolicy="no-referrer"
                  onError={() => setBottomImageFailed(true)}
                  className={`absolute inset-0 w-full h-full object-cover object-[50%_60%] block animate-healing-drift transition-opacity duration-[1500ms] ease-in-out ${
                    bottomScene === 'room' || bottomVideoFailed
                      ? 'opacity-100'
                      : 'opacity-0'
                  }`}
                />
              )}

              {!bottomVideoFailed && (
                <video
                  ref={bottomVideoRef}
                  src="/assets/aistudio/____1_ca913498.mp4"
                  aria-label="창가 햇살 아래 쉬고 있는 모습 영상"
                  muted
                  playsInline
                  preload="auto"
                  onTimeUpdate={() => {
                    const video = bottomVideoRef.current;
                    if (
                      bottomScene === 'window' &&
                      video &&
                      Number.isFinite(video.duration) &&
                      video.duration > 2 &&
                      video.currentTime >= video.duration - 1.5
                    ) {
                      setBottomScene('room');
                    }
                  }}
                  onEnded={() => setBottomScene('room')}
                  onError={() => {
                    setBottomVideoFailed(true);
                    setBottomScene('room');
                  }}
                  className={`absolute inset-0 w-full h-full object-cover object-[50%_30%] block transition-opacity duration-[1500ms] ease-in-out ${
                    bottomScene === 'window' ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              )}

              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-2/3 bg-gradient-to-t from-[#2C1F15]/80 via-[#2C1F15]/30 to-transparent"
                aria-hidden="true"
              />
              <figcaption className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-7 sm:right-7 z-20">
                <span className="font-warm-serif block text-[20px] sm:text-[26px] md:text-[30px] font-bold tracking-[0.08em] text-[#FFF7EE] drop-shadow-[0_2px_6px_rgba(32,20,10,0.45)]">
                  힐링공간
                </span>
                <span
                  className="mt-1.5 block h-[2px] w-9 bg-[#F5B489]/90"
                  aria-hidden="true"
                />
                <span className="mt-2 block text-[12px] sm:text-[13px] text-[#FFF3E6]/90 drop-shadow-[0_1px_3px_rgba(32,20,10,0.5)]">
                  {isCelloPlaying
                    ? '조용한 첼로 연주 중 · 다시 터치하면 멈춰요'
                    : '영상을 터치하면 조용한 첼로 연주가 나와요'}
                </span>
              </figcaption>
            </div>
          ) : (
            <div className="flex flex-col aspect-[16/9] md:max-h-[420px] items-center justify-center bg-[#F7F1E7] px-6 py-12 text-center">
              <span className="font-warm-serif text-[22px] sm:text-[28px] font-bold tracking-[0.08em] text-[#5C4636]">
                힐링공간
              </span>
              <span className="mt-2 text-[13px] text-[#786A5E]">
                {isCelloPlaying
                  ? '조용한 첼로 연주 중 · 다시 터치하면 멈춰요'
                  : '터치하면 조용한 첼로 연주가 나와요'}
              </span>
            </div>
          )}
        </figure>

        <FourSeasonsGallery />
      </main>

      <footer className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-8 border-t border-[#EAE0D5]">
        <audio
          ref={bgmAudioRef}
          src={BGM_AUDIO_SRC}
          loop
          preload="auto"
          playsInline
          onPlay={() => {
            setIsBgmPlaying(true);
            setBgmAwaitingGesture(false);
            setBgmLoadError(false);
          }}
          onPause={() => setIsBgmPlaying(false)}
          onError={() => {
            bgmDesiredRef.current = false;
            setIsBgmPlaying(false);
            setBgmAwaitingGesture(false);
            setBgmLoadError(true);
          }}
        />

        <section
          aria-label="배경음악 조절"
          className="mb-5 rounded-2xl bg-white border border-[#EAE0D5] px-4 py-3.5 sm:px-5 sm:py-4 shadow-[0_2px_10px_rgba(68,48,32,0.04)]"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-5">
            <div className="flex items-center justify-between sm:justify-start gap-3">
              <div className="min-w-0">
                <p className="text-[14px] font-semibold text-[#2B2520] leading-tight">
                  배경음악
                </p>
                <p className="mt-0.5 text-[12px] text-[#786A5E] leading-tight">
                  {bgmLoadError
                    ? '음악 파일을 불러오지 못했어요'
                    : isBgmPlaying
                      ? '온화한 첼로의 오후 재생 중'
                      : bgmAwaitingGesture
                        ? '화면을 터치하면 배경음악이 나와요'
                        : '배경음악이 꺼져 있어요'}
                </p>
              </div>

              <button
                type="button"
                data-bgm-skip-unlock="true"
                onClick={handleToggleBgm}
                aria-pressed={isBgmPlaying}
                aria-label={isBgmPlaying ? '배경음악 끄기' : '배경음악 켜기'}
                className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl text-[13px] font-semibold tracking-tight transition-colors cursor-pointer select-none touch-manipulation [-webkit-tap-highlight-color:transparent] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B95329] ${
                  isBgmPlaying
                    ? 'bg-[#B95329] hover:bg-[#A14621] text-white'
                    : 'bg-[#F7F1E7] hover:bg-[#EFE5D7] text-[#3A322B] border border-[#EAE0D5]'
                }`}
              >
                {isBgmPlaying ? (
                  <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <VolumeX className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>{isBgmPlaying ? 'ON' : 'OFF'}</span>
              </button>
            </div>

            <div className="flex items-center gap-2.5 sm:flex-1 sm:max-w-xs min-w-0">
              <label
                htmlFor="bgm-volume-slider"
                className="text-[13px] font-medium text-[#6B5E53] whitespace-nowrap shrink-0"
              >
                볼륨
              </label>
              <input
                id="bgm-volume-slider"
                data-bgm-skip-unlock="true"
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={bgmVolume}
                onChange={(event) => handleBgmVolumeChange(Number(event.target.value))}
                aria-label="배경음악 볼륨 조절"
                className="w-full min-w-0 min-h-[44px] accent-[#B95329] cursor-pointer touch-manipulation bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B95329]"
              />
              <span className="w-9 text-right text-[13px] font-medium text-[#5C5046] tabular-nums shrink-0">
                {Math.round(bgmVolume * 100)}%
              </span>
            </div>
          </div>
        </section>

        <p className="text-[13px] text-[#786A5E]">연습용 예시 페이지</p>
      </footer>
    </div>
  );
}
