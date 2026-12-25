import { CornerDownLeft, RotateCcw, Terminal as TerminalIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  executeTerminalCommand,
  INITIAL_TERMINAL_LINES,
  QUICK_COMMANDS,
  type TerminalLine,
} from '../utils/terminalEngine';
import { DigitalStamp } from './motion/DigitalStamp';
import { EvidenceReveal } from './motion/EvidenceReveal';
import { StaggeredHeading } from './motion/StaggeredHeading';

export function DeveloperTerminal() {
  const [lines, setLines] = useState<TerminalLine[]>(INITIAL_TERMINAL_LINES);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const outputRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const counterRef = useRef(1);

  useEffect(() => {
    const container = outputRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [lines]);

  const runCommand = (rawCommand: string) => {
    const trimmed = rawCommand.trim();
    if (!trimmed) return;

    counterRef.current += 1;
    const result = executeTerminalCommand(trimmed, `log-${counterRef.current}`);

    if (result.action === 'clear') {
      setLines([]);
    } else if (result.lines.length > 0) {
      setLines((prev) => [...prev, ...result.lines]);
    }

    setHistory((prev) => [trimmed, ...prev.slice(0, 19)]);
    setHistoryIndex(-1);
    setInput('');
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    runCommand(input);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (history.length === 0) return;
      const next = Math.min(historyIndex + 1, history.length - 1);
      setHistoryIndex(next);
      setInput(history[next]);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (historyIndex <= 0) {
        setHistoryIndex(-1);
        setInput('');
      } else {
        const next = historyIndex - 1;
        setHistoryIndex(next);
        setInput(history[next]);
      }
    }
  };

  return (
    <section
      id="playground"
      aria-labelledby="developer-terminal-heading"
      className="bg-[#F1EEE4] py-24 sm:py-28 text-[#111315] dark:bg-[#17191D] dark:text-[#F1EEE4] border-t border-[#111315]/10 dark:border-[#F1EEE4]/10"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Intro Column */}
          <EvidenceReveal className="lg:col-span-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#C94040] dark:text-[#F5D52A]">
                07 // DIGITAL TERMINAL
              </span>
              <DigitalStamp label="SAFE SHELL" tone="ink" tilted={false} size="sm" />
            </div>

            <StaggeredHeading
              as="h2"
              id="developer-terminal-heading"
              lines={['INVESTIGATION LOGS']}
              className="mt-3 font-display text-3xl sm:text-4xl font-extrabold leading-[1.05] tracking-[-0.03em] text-[#111315] dark:text-[#F1EEE4]"
            />

            <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#464A4F] dark:text-[#A4B0A0]">
              Query verified case records, locations, toolkit, and developer status using safe allowlisted commands.
            </p>

            <div
              className="mt-6 flex flex-wrap gap-2"
              aria-label="Selectable investigation terminal commands"
            >
              {QUICK_COMMANDS.map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => {
                    runCommand(cmd);
                    inputRef.current?.focus();
                  }}
                  className="rounded-lg border border-[#111315]/18 bg-[#FAF8F2] px-3 py-1.5 font-mono text-xs font-semibold text-[#111315] transition-colors hover:border-[#111315] hover:bg-[#111315] hover:text-[#F5D52A] dark:border-[#F1EEE4]/18 dark:bg-[#111315] dark:text-[#F1EEE4] dark:hover:border-[#F5D52A] dark:hover:text-[#F5D52A] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {cmd}
                </button>
              ))}
            </div>
          </EvidenceReveal>

          {/* Right Interactive Forensic Console */}
          <EvidenceReveal delay={0.08} className="lg:col-span-8">
            <div className="overflow-hidden rounded-2xl border border-[#111315]/18 bg-[#111315] text-[#F1EEE4] shadow-[0_28px_60px_-28px_rgba(17,19,21,0.55)] dark:border-[#F1EEE4]/16">
              <div className="flex items-center justify-between border-b border-[#F1EEE4]/12 bg-[#0C0E10] px-5 py-3.5">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#C94040]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#F5D52A]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#A4B0A0]" />
                  </div>
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#A4B0A0]">
                    <TerminalIcon className="h-3.5 w-3.5 text-[#F5D52A]" aria-hidden="true" />
                    israruddin@system:~$ · CASE ISR-001
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setLines(INITIAL_TERMINAL_LINES);
                    setInput('');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#F1EEE4]/14 px-3 py-1 font-mono text-[11px] text-[#A4B0A0] transition-colors hover:border-[#F5D52A] hover:text-[#F5D52A] cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>

              <div
                ref={outputRef}
                onClick={() => inputRef.current?.focus()}
                aria-live="polite"
                data-testid="developer-terminal-output"
                className="h-76 overflow-y-auto px-5 py-5 font-mono text-xs sm:text-sm leading-relaxed space-y-2"
              >
                {lines.length === 0 ? (
                  <p className="text-[#88908A]">
                    Logs cleared. Type <span className="text-[#F5D52A]">help</span> or click a command chip.
                  </p>
                ) : (
                  lines.map((line) => {
                    if (line.kind === 'command') {
                      return (
                        <p key={line.id} className="pt-1 text-[#F1EEE4]">
                          <span className="text-[#F5D52A]">israruddin@system</span>
                          <span className="text-[#88908A]">:~$ </span>
                          <span>{line.text}</span>
                        </p>
                      );
                    }
                    const tone =
                      line.kind === 'accent'
                        ? 'text-[#F5D52A]'
                        : line.kind === 'error'
                          ? 'text-[#E36B6B]'
                          : line.kind === 'muted'
                            ? 'text-[#A4B0A0]'
                            : 'text-[#E8E5DC]';

                    return (
                      <p key={line.id} className={`whitespace-pre-wrap pl-1 ${tone}`}>
                        {line.text}
                      </p>
                    );
                  })
                )}
              </div>

              <form
                onSubmit={handleSubmit}
                className="flex items-center gap-3 border-t border-[#F1EEE4]/12 bg-[#0C0E10] px-5 py-3.5"
              >
                <label
                  htmlFor="dev-terminal-input"
                  className="font-mono text-xs sm:text-sm text-[#F5D52A] whitespace-nowrap shrink-0"
                >
                  israruddin@system:~$
                </label>
                <input
                  ref={inputRef}
                  id="dev-terminal-input"
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="whoami, objective, status, places, cases..."
                  autoComplete="off"
                  spellCheck={false}
                  className="min-w-0 flex-1 bg-transparent font-mono text-xs sm:text-sm text-[#F1EEE4] placeholder:text-[#7A817C] focus:outline-none"
                />
                <span
                  aria-hidden="true"
                  className="hidden sm:inline-block h-4 w-1.5 bg-[#F5D52A] animate-cursor-blink"
                />
                <button
                  type="submit"
                  aria-label="Run command"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#F5D52A] px-4 py-1.5 font-mono text-xs font-extrabold uppercase tracking-wider text-[#111315] hover:bg-[#FCE254] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Run</span>
                  <CornerDownLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </form>
            </div>
          </EvidenceReveal>
        </div>
      </div>
    </section>
  );
}
