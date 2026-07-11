import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import ProgressIndicator from './ProgressIndicator';

interface PersonalInfoStepProps {
  name: string;
  onNameChange: (value: string) => void;
  onContinue: () => void;
  onBack: () => void;
}

type SpeechRecognitionInstance = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: { 0: { 0: { transcript: string } } } }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

function getSpeechRecognition(): (new () => SpeechRecognitionInstance) | null {
  const win = window as Window & {
    SpeechRecognition?: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

export default function PersonalInfoStep({
  name,
  onNameChange,
  onContinue,
  onBack,
}: PersonalInfoStepProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const canUseVoice = Boolean(getSpeechRecognition());

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => () => {
    recognitionRef.current?.stop();
  }, []);

  const handleContinue = () => {
    if (!name.trim()) return;
    onContinue();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleContinue();
    }
  };

  const toggleVoice = () => {
    const SpeechRecognitionCtor = getSpeechRecognition();
    if (!SpeechRecognitionCtor) return;

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const recognition = new SpeechRecognitionCtor();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      onNameChange(transcript.trim());
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };

  return (
    <div className="bg-card rounded-2xl border shadow-sm p-6 sm:p-8 space-y-6">
      <ProgressIndicator currentStep={1} totalSteps={3} />

      <div className="space-y-2">
        <label htmlFor="guest-full-name" className="text-base sm:text-lg font-bold block">
          Full Name *
        </label>
        <div className="relative">
          <Input
            id="guest-full-name"
            ref={inputRef}
            placeholder="Your full name"
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            onKeyDown={handleKeyDown}
            className="text-base sm:text-lg h-14 sm:h-16 rounded-xl pr-14"
            required
            autoComplete="name"
            aria-required="true"
          />
          {canUseVoice && (
            <button
              type="button"
              onClick={toggleVoice}
              className={`absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center transition-colors touch-manipulation ${
                listening ? 'bg-destructive/10 text-destructive' : 'bg-muted text-muted-foreground hover:bg-accent'
              }`}
              aria-label={listening ? 'Stop voice input' : 'Start voice input'}
            >
              {listening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>
          )}
        </div>
      </div>

      <div className="flex gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={onBack}
          className="flex-1 h-12 sm:h-14 rounded-xl text-base font-semibold touch-manipulation"
        >
          Back
        </Button>
        <Button
          type="button"
          onClick={handleContinue}
          disabled={!name.trim()}
          className="flex-1 h-12 sm:h-14 rounded-xl text-base font-bold touch-manipulation teams-gradient text-primary-foreground border-0 shadow-lg disabled:opacity-50"
        >
          Continue
        </Button>
      </div>
    </div>
  );
}
