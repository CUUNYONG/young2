import { useEffect, useState } from 'react';

interface SeasonEntry {
  id: 'spring' | 'summer' | 'autumn' | 'winter';
  label: string;
  title: string;
  subtitle: string;
  portraitSrc: string;
  portraitAlt: string;
  landscapeSrc: string;
  landscapeAlt: string;
}

const SEASONS: SeasonEntry[] = [
  {
    id: 'spring',
    label: '봄',
    title: '봄 풍경',
    subtitle: '벚꽃과 연둣빛 새순이 피어나는 산책길',
    portraitSrc: '/src/assets/images/spring_forest_portrait_1796353941465.jpg',
    portraitAlt: '벚꽃과 새순이 어우러진 봄 숲길',
    landscapeSrc: '/src/assets/images/spring_walkway_landscape_1796353941355.jpg',
    landscapeAlt: '벚꽃이 핀 봄날의 나무 난간 산책로',
  },
  {
    id: 'summer',
    label: '여름',
    title: '여름 풍경',
    subtitle: '짙은 녹음과 시원한 햇살이 어우러진 숲길',
    portraitSrc: '/src/assets/images/summer_forest_portrait_1796353942209.jpg',
    portraitAlt: '초록 잎과 햇살이 비추는 여름 숲속 길',
    landscapeSrc: '/src/assets/images/summer_walkway_landscape_1796353943276.jpg',
    landscapeAlt: '푸른 나무 그늘이 드리운 여름 산책로',
  },
  {
    id: 'autumn',
    label: '가을',
    title: '가을 풍경',
    subtitle: '붉고 노란 단풍과 낙엽이 물든 고즈넉한 길',
    portraitSrc: '/assets/autumn/20261118_120609.webp',
    portraitAlt: '붉은색과 주황색 단풍으로 물든 숲',
    landscapeSrc: '/assets/autumn/20261118_130525.webp',
    landscapeAlt: '낙엽이 내려앉은 길과 그 옆으로 이어지는 단풍나무',
  },
  {
    id: 'winter',
    label: '겨울',
    title: '겨울 풍경',
    subtitle: '하얀 눈이 소복이 내려앉은 고요한 산책길',
    portraitSrc: '/src/assets/images/winter_forest_portrait_1796353942254.jpg',
    portraitAlt: '하얀 눈이 쌓인 고요한 겨울 숲길',
    landscapeSrc: '/src/assets/images/winter_walkway_landscape_1796353943600.jpg',
    landscapeAlt: '눈 덮인 산자락을 따라 이어지는 겨울 산책로',
  },
];

const SEASON_CYCLE_MS = 5000;

export function FourSeasonsGallery() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SEASONS.length);
    }, SEASON_CYCLE_MS);

    return () => window.clearInterval(timer);
  }, [activeIndex]);

  const activeSeason = SEASONS[activeIndex];

  const markFailed = (key: string) => {
    setFailedImages((prev) => ({ ...prev, [key]: true }));
  };

  return (
    <section aria-labelledby="seasons-gallery-title" className="mt-6 sm:mt-8">
      <div className="mb-3.5 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h2
            id="seasons-gallery-title"
            className="font-warm-serif text-xl sm:text-2xl font-bold text-[#5C4636] tracking-tight"
          >
            {activeSeason.title}
          </h2>
          <p className="mt-0.5 text-[13px] text-[#786A5E]">
            {activeSeason.subtitle}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="계절 선택"
          className="inline-grid grid-cols-4 gap-1 rounded-xl border border-[#EAE0D5] bg-[#F7F1E7] p-1 self-start sm:self-auto"
        >
          {SEASONS.map((season, index) => {
            const selected = index === activeIndex;
            return (
              <button
                key={season.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveIndex(index)}
                className={`min-h-[40px] sm:min-h-[44px] px-3 sm:px-3.5 rounded-lg text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer touch-manipulation [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B95329] ${
                  selected
                    ? 'bg-[#B95329] text-white shadow-xs'
                    : 'text-[#5C5046] hover:text-[#2B2520]'
                }`}
              >
                {season.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid items-start gap-3 sm:grid-cols-[9fr_28.44fr] sm:gap-4">
        <div className="relative mx-auto w-full max-w-[240px] sm:max-w-none aspect-[9/16] rounded-2xl overflow-hidden bg-[#F7F1E7] border border-[#EAE0D5]">
          {SEASONS.map((season, index) => {
            const isActive = index === activeIndex;
            const imageKey = `${season.id}-portrait`;
            const hasFailed = Boolean(failedImages[imageKey]);

            return hasFailed ? (
              <div
                key={imageKey}
                aria-hidden={!isActive}
                className={`absolute inset-0 flex items-center justify-center p-4 text-center text-[13px] text-[#786A5E] transition-opacity duration-700 ease-in-out ${
                  isActive ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'
                }`}
              >
                {season.title}
              </div>
            ) : (
              <img
                key={imageKey}
                src={season.portraitSrc}
                alt={season.portraitAlt}
                referrerPolicy="no-referrer"
                aria-hidden={!isActive}
                onError={() => markFailed(imageKey)}
                className={`absolute inset-0 h-full w-full object-cover block transition-opacity duration-700 ease-in-out ${
                  isActive ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'
                }`}
              />
            );
          })}
        </div>

        <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden bg-[#F7F1E7] border border-[#EAE0D5]">
          {SEASONS.map((season, index) => {
            const isActive = index === activeIndex;
            const imageKey = `${season.id}-landscape`;
            const hasFailed = Boolean(failedImages[imageKey]);

            return hasFailed ? (
              <div
                key={imageKey}
                aria-hidden={!isActive}
                className={`absolute inset-0 flex items-center justify-center p-4 text-center text-[13px] text-[#786A5E] transition-opacity duration-700 ease-in-out ${
                  isActive ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'
                }`}
              >
                {season.title}
              </div>
            ) : (
              <img
                key={imageKey}
                src={season.landscapeSrc}
                alt={season.landscapeAlt}
                referrerPolicy="no-referrer"
                aria-hidden={!isActive}
                onError={() => markFailed(imageKey)}
                className={`absolute inset-0 h-full w-full object-cover block transition-opacity duration-700 ease-in-out ${
                  isActive ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'
                }`}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
