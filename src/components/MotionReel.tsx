import { useEffect, useState } from 'react';
import { Captions, Pause, Play, RotateCcw } from 'lucide-react';
import { REEL_CHAPTERS } from '../data/agencyData';
import { ImageWithFallback } from './ImageWithFallback';

export function MotionReel() {
  const [chapterIndex, setChapterIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [showCaptions, setShowCaptions] = useState(true);

  const chapter = REEL_CHAPTERS[chapterIndex];

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setChapterIndex((prev) => (prev + 1) % REEL_CHAPTERS.length);
    }, 8000);
    return () => window.clearInterval(timer);
  }, [isPlaying, chapterIndex]);

  return (
    <section id="process" className="bg-[#F8F9FA] border-b border-[#E8EAED] py-20 lg:py-24">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-[13px] font-medium text-[#5F6368] mb-3">
              How we work
              <span aria-hidden="true" className="mx-2 text-[#DADCE0]">
                ·
              </span>
              4-phase growth process
            </p>
            <h2 className="font-display font-semibold text-[#202124] tracking-[-0.025em] leading-[1.15] text-[clamp(1.85rem,3vw,2.65rem)]">
              From audit to compounding revenue in one quarter
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowCaptions((prev) => !prev)}
              aria-pressed={showCaptions}
              className={`inline-flex items-center gap-1.5 h-10 px-4 rounded-full border text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                showCaptions
                  ? 'bg-[#E8F0FE] border-[#1A73E8]/30 text-[#174EA6]'
                  : 'bg-white border-[#DADCE0] text-[#5F6368] hover:text-[#202124]'
              }`}
            >
              <Captions className="w-4 h-4" />
              Captions
            </button>
            <button
              type="button"
              onClick={() => {
                setChapterIndex(0);
                setIsPlaying(true);
              }}
              aria-label="Restart showreel from chapter 1"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white border border-[#DADCE0] text-[#5F6368] hover:text-[#202124] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8">
            <div className="relative rounded-[28px] overflow-hidden border border-[#DADCE0] bg-[#202124] aspect-[16/9]">
              <div
                key={`${chapter.id}-${isPlaying ? 'play' : 'pause'}`}
                className={`absolute inset-0 ${isPlaying ? 'animate-ken-burns' : ''}`}
              >
                <ImageWithFallback
                  src={chapter.image}
                  alt={chapter.title}
                  className="w-full h-full"
                  label={chapter.title}
                />
              </div>

              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/15 pointer-events-none" />

              <div className="absolute top-5 left-5 right-5 flex items-center justify-between gap-4">
                <span className="text-[12px] font-medium text-white/95 tracking-normal">
                  Chapter {chapter.index} of 04
                  <span aria-hidden="true" className="mx-2 text-white/50">
                    ·
                  </span>
                  {chapter.speaker}
                </span>
                <span className="font-mono text-[12px] text-white/90 tabular-nums">
                  {chapter.duration}
                </span>
              </div>

              <div className="absolute bottom-5 left-5 right-5 flex flex-col gap-4">
                {showCaptions && (
                  <div className="max-w-xl animate-panel-in">
                    <h3 className="font-display text-[22px] sm:text-[26px] font-semibold text-white tracking-[-0.015em] leading-[1.2]">
                      {chapter.title}
                    </h3>
                    <p className="mt-2 text-[14px] sm:text-[15px] leading-[1.55] text-white/90">
                      {chapter.caption}
                    </p>
                  </div>
                )}

                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setIsPlaying((prev) => !prev)}
                    aria-label={isPlaying ? 'Pause showreel' : 'Play showreel'}
                    className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-white text-[#202124] hover:bg-[#F1F3F4] transition-colors shrink-0 cursor-pointer"
                  >
                    {isPlaying ? (
                      <Pause className="w-4 h-4 fill-current" />
                    ) : (
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    )}
                  </button>

                  <div className="flex-1 grid grid-cols-4 gap-2">
                    {REEL_CHAPTERS.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setChapterIndex(idx);
                          setIsPlaying(true);
                        }}
                        aria-label={`Jump to chapter ${item.index}: ${item.title}`}
                        className="h-6 flex items-center cursor-pointer group"
                      >
                        <div className="w-full h-1 rounded-full bg-white/30 overflow-hidden">
                          <div
                            key={`${idx}-${chapterIndex}-${isPlaying}`}
                            className={`h-full bg-white origin-left ${
                              idx < chapterIndex
                                ? 'w-full'
                                : idx === chapterIndex
                                  ? 'w-full'
                                  : 'w-0'
                            }`}
                            style={
                              idx === chapterIndex && isPlaying
                                ? {
                                    animation: `subtleProgress ${item.durationSec}s linear forwards`,
                                  }
                                : undefined
                            }
                          />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col gap-3">
            {REEL_CHAPTERS.map((item, idx) => {
              const active = idx === chapterIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setChapterIndex(idx);
                    setIsPlaying(true);
                  }}
                  className={`w-full flex-1 text-left rounded-[20px] p-5 border transition-colors duration-150 cursor-pointer flex flex-col justify-between ${
                    active
                      ? 'bg-white border-[#1A73E8] text-[#202124]'
                      : 'bg-white border-[#E8EAED] text-[#5F6368] hover:border-[#DADCE0] hover:text-[#202124]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between text-[12px] font-mono tabular-nums">
                      <span className={active ? 'text-[#1A73E8] font-medium' : 'text-[#5F6368]'}>
                        {item.index}
                      </span>
                      <span className="text-[#70757A]">{item.duration}</span>
                    </div>
                    <h4 className="mt-1.5 font-display text-[15px] font-semibold text-[#202124] leading-snug">
                      {item.title}
                    </h4>
                  </div>
                  <p className="mt-2 text-[12px] text-[#5F6368]">{item.keyTakeaway}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
