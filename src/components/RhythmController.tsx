import { useState, useEffect, useRef } from 'react';
import * as Tone from 'tone';
import { Play, Square, Volume2, Music, ChevronUp, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { useLang } from '@/src/i18n';
import { STEP_LABELS, stepVelocity } from '@/src/lib/metronome';

interface RhythmControllerProps {
  className?: string;
  bpm?: number;
  setBpm?: (bpm: number) => void;
  isPlaying?: boolean;
  setIsPlaying?: (playing: boolean) => void;
}

// Guitar-practice electronic metronome: Reggae One Drop on an
// eighth-note grid (1 & 2 & 3 & 4 &). A single sine beep is the only
// sound — steps differ only in velocity or silence (see
// src/lib/metronome.ts). Timing runs on the Tone.Transport audio
// clock with lookahead scheduling, so long playbacks do not drift;
// the step highlight is synced to the audible beep via Tone.Draw.
export function RhythmController({
  className,
  bpm: externalBpm,
  setBpm: externalSetBpm,
  isPlaying: externalIsPlaying,
  setIsPlaying: externalSetIsPlaying
}: RhythmControllerProps) {
  const { t } = useLang();
  const [internalBpm, setInternalBpm] = useState(120);
  const [internalIsPlaying, setInternalIsPlaying] = useState(false);
  const [volume, setVolume] = useState(-10);
  const [skankOn, setSkankOn] = useState(() => localStorage.getItem('tabflow-skank') !== 'off');
  const [currentStep, setCurrentStep] = useState(-1);

  const bpm = externalBpm !== undefined ? externalBpm : internalBpm;
  const setBpm = externalSetBpm !== undefined ? externalSetBpm : setInternalBpm;
  const isPlaying = externalIsPlaying !== undefined ? externalIsPlaying : internalIsPlaying;
  const setIsPlaying = externalSetIsPlaying !== undefined ? externalSetIsPlaying : setInternalIsPlaying;

  const loopRef = useRef<Tone.Loop | null>(null);
  const stepRef = useRef(0);
  const skankRef = useRef(skankOn);

  useEffect(() => {
    skankRef.current = skankOn;
    localStorage.setItem('tabflow-skank', skankOn ? 'on' : 'off');
  }, [skankOn]);

  useEffect(() => {
    // One electronic beep: a plain sine blip, always the same pitch.
    const beep = new Tone.Synth({
      oscillator: { type: 'sine' },
      envelope: { attack: 0.001, decay: 0.05, sustain: 0, release: 0.05 }
    }).toDestination();

    Tone.Transport.timeSignature = 4;

    const loop = new Tone.Loop((time) => {
      const step = stepRef.current % 8;
      stepRef.current += 1;
      const velocity = stepVelocity(step, skankRef.current);
      if (velocity > 0) {
        beep.triggerAttackRelease('A5', 0.06, time, velocity);
      }
      // Highlight the step at the moment it sounds, not when scheduled.
      Tone.getDraw().schedule(() => setCurrentStep(step), time);
    }, '8n');

    loopRef.current = loop;
    return () => {
      loop.dispose();
      beep.dispose();
    };
  }, []);

  useEffect(() => {
    Tone.Transport.bpm.value = bpm;
  }, [bpm]);

  useEffect(() => {
    Tone.Destination.volume.value = volume;
  }, [volume]);

  useEffect(() => {
    const handlePlayback = async () => {
      if (isPlaying) {
        if (Tone.context.state !== 'running') {
          await Tone.start();
        }
        stepRef.current = 0;
        setCurrentStep(-1);
        Tone.Transport.start();
        loopRef.current?.start(0);
      } else {
        Tone.Transport.stop();
        loopRef.current?.stop();
        setCurrentStep(-1);
      }
    };
    handlePlayback();
  }, [isPlaying]);

  const togglePlay = async () => {
    if (Tone.context.state !== 'running') {
      await Tone.start();
    }
    setIsPlaying(!isPlaying);
  };

  const adjustBpm = (delta: number) => {
    setBpm(prev => Math.min(240, Math.max(40, prev + delta)));
  };

  return (
    <div className={`p-4 border rounded-2xl flex flex-col gap-4 ${className}`}>
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className={`absolute -inset-1 rounded-full bg-primary/20 blur-sm ${isPlaying ? 'animate-pulse' : 'hidden'}`} />
            <Music className="w-4 h-4 text-primary relative" />
          </div>
          <h3 className="font-black text-[10px] uppercase tracking-[0.2em] text-white/40">{t('rhythmEngine')}</h3>
          <span className="text-[9px] font-black uppercase tracking-widest text-slate-600">One Drop</span>
        </div>
        <button
          onClick={() => setSkankOn(v => !v)}
          className={`px-2.5 py-1 rounded-lg text-[9px] font-black tracking-widest uppercase transition-all ${
            skankOn
              ? 'bg-primary text-white shadow-lg shadow-primary/20'
              : 'bg-background/50 text-slate-500 hover:text-slate-300'
          }`}
          title={t('skank')}
        >
          {t('skank')} {skankOn ? 'ON' : 'OFF'}
        </button>
      </div>

      {/* Eighth-note step grid: 1 & 2 & 3 & 4 & — the sounding step lights up. */}
      <div className="flex items-stretch gap-1.5">
        {STEP_LABELS.map((label, i) => {
          const isBeat = i % 2 === 0;
          const active = currentStep === i;
          return (
            <div
              key={i}
              className={`flex-1 flex flex-col items-center justify-center gap-1 rounded-lg border py-1.5 transition-all duration-75 ${
                active
                  ? 'bg-primary border-primary text-white shadow-lg shadow-primary/30 scale-105'
                  : 'bg-background/50 border-white/5 ' + (isBeat ? 'text-slate-300' : 'text-slate-600')
              } ${i === 0 && !active ? 'opacity-50' : ''}`}
            >
              <span className={isBeat ? 'text-sm font-black font-mono leading-none' : 'text-[10px] font-bold font-mono leading-none'}>{label}</span>
              <span className={`w-1 h-1 rounded-full ${
                active
                  ? 'bg-white'
                  : i === 4
                    ? 'bg-primary'
                    : i === 2 || i === 6
                      ? 'bg-slate-500'
                      : !isBeat && skankOn
                        ? 'bg-slate-600'
                        : 'bg-transparent'
              }`} />
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-6">
        <Button
          variant={isPlaying ? "destructive" : "default"}
          size="icon"
          onClick={togglePlay}
          className="shrink-0 rounded-2xl w-14 h-14 bg-primary hover:bg-primary/90 text-white shadow-xl shadow-primary/10 transition-transform active:scale-90"
        >
          {isPlaying ? <Square className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current" />}
        </Button>

        <div className="flex-1 flex flex-col gap-2">
          <div className="flex justify-between items-center text-[10px] uppercase font-black tracking-widest text-slate-500">
            <span>{t('tempo')}</span>
            <div className="flex items-center gap-2">
              <button
                className="hover:text-primary transition-colors p-0.5 rounded hover:bg-white/5"
                onClick={() => adjustBpm(-1)}
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              <input
                type="number"
                value={bpm}
                onChange={(e) => setBpm(Number(e.target.value))}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowUp') adjustBpm(1);
                  if (e.key === 'ArrowDown') adjustBpm(-1);
                }}
                className="w-10 h-6 bg-transparent border-none text-primary font-bold text-center p-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none focus:outline-none"
              />
              <button
                className="hover:text-primary transition-colors p-0.5 rounded hover:bg-white/5"
                onClick={() => adjustBpm(1)}
              >
                <ChevronUp className="w-3.5 h-3.5" />
              </button>
              <span className="ml-1">BPM</span>
            </div>
          </div>
          <div className="flex gap-3 items-center">
            <Slider
              value={[bpm]}
              min={40}
              max={240}
              step={1}
              onValueChange={(v) => setBpm(v[0])}
              className="flex-1"
            />
          </div>
        </div>

        <div className="w-20 hidden md:flex flex-col gap-2">
          <div className="flex items-center gap-2 text-[10px] uppercase font-black tracking-widest text-slate-500">
            <Volume2 className="w-3 h-3" />
            <span>{t('vol')}</span>
          </div>
          <Slider
            value={[volume]}
            min={-40}
            max={0}
            step={1}
            onValueChange={(v) => setVolume(v[0])}
          />
        </div>
      </div>
    </div>
  );
}
