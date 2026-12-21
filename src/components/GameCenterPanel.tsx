import { Coins, Crown, Sparkles, X } from 'lucide-react';
import {
  formatCoinBdtValue,
  GAME_CENTER_GAMES,
} from '../data/liveCatalog';
import { MiniGameItem } from '../types';

interface GameCenterPanelProps {
  coinBalance: number;
  onSelectGame: (game: MiniGameItem) => void;
  onOpenCoinShop?: () => void;
  onClose?: () => void;
  variant?: 'modal' | 'inline';
}

export function GameCenterPanel({
  coinBalance,
  onSelectGame,
  onOpenCoinShop,
  onClose,
  variant = 'modal',
}: GameCenterPanelProps) {
  const content = (
    <div className="relative overflow-hidden rounded-t-[28px] sm:rounded-[28px] border-2 border-[#F4C44E]/75 bg-[radial-gradient(circle_at_top,#2D1219,#140B14_52%,#0A080C)] shadow-[0_-10px_45px_rgba(244,196,78,0.28)]">
      {/* Ornate Golden-Crimson Header Marquee (GAME CENTER) */}
      <div className="relative border-b border-[#F4C44E]/35 bg-gradient-to-b from-[#5F1223] via-[#3A0C1B] to-[#1D0916] px-4 pt-4 pb-3">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Game Center"
            className="absolute right-3 top-3 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-[#F4C44E]/45 bg-black/50 text-[#FEF08A] hover:bg-black/75"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        <div className="mx-auto flex max-w-sm flex-col items-center text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#F4C44E]/60 bg-[#260918] px-3 py-0.5 text-[10px] font-bold text-[#FEF08A] shadow">
            <Crown className="h-3 w-3 text-[#F4C44E]" />
            <span>OFFICIAL COIN RATE: 100,000 = ৳600 BDT</span>
          </div>

          <div className="mt-2 flex items-center justify-center gap-2">
            <Sparkles className="h-4 w-4 text-[#F4C44E]" />
            <h2 className="font-display text-2xl sm:text-3xl font-black tracking-wider bg-gradient-to-b from-[#FFFBEB] via-[#FDE047] to-[#D97706] bg-clip-text text-transparent drop-shadow-[0_2px_6px_rgba(244,196,78,0.5)]">
              GAME CENTER
            </h2>
            <Sparkles className="h-4 w-4 text-[#F4C44E]" />
          </div>
        </div>

        {/* Live Balance & BDT Rate Value Strip */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F4C44E]/30 bg-black/45 px-3 py-2 text-xs">
          <div className="flex items-center gap-2">
            <Coins className="h-4 w-4 text-[#F4C44E] shrink-0" />
            <span className="font-mono font-extrabold text-white tabular-nums">
              {coinBalance.toLocaleString()} Coins
            </span>
            <span className="font-mono text-[11px] font-semibold text-emerald-300 tabular-nums">
              ({formatCoinBdtValue(coinBalance)})
            </span>
          </div>
          {onOpenCoinShop && (
            <button
              type="button"
              onClick={onOpenCoinShop}
              className="rounded-lg bg-gradient-to-r from-[#F4C44E] to-[#EA580C] px-2.5 py-1 font-mono text-[10px] font-black text-[#1E082B] hover:brightness-110"
            >
              + BUY COINS
            </button>
          )}
        </div>
      </div>

      {/* 5-Column x 4-Row Royal Game Grid (All 20 Games) */}
      <div className="max-h-[58vh] overflow-y-auto p-3 sm:p-4">
        <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5 sm:gap-3">
          {GAME_CENTER_GAMES.map((game) => (
            <button
              key={game.id}
              type="button"
              onClick={() => onSelectGame(game)}
              className="group flex flex-col items-center gap-1.5 rounded-xl p-1 text-center transition-transform hover:-translate-y-0.5 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4C44E]"
            >
              <div
                className={`relative flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center overflow-hidden rounded-2xl border-2 border-[#F4C44E]/80 bg-gradient-to-br ${
                  game.gradient ?? 'from-[#3B1366] to-[#1A082A]'
                } shadow-[0_6px_16px_rgba(0,0,0,0.5)] group-hover:border-[#FEF08A]`}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0.5 rounded-[13px] border border-white/25"
                />
                <span className="text-2xl sm:text-3xl drop-shadow">
                  {game.symbols[0]}
                </span>
                {game.badge && (
                  <span className="absolute top-0.5 right-0.5 rounded bg-black/70 px-1 py-[1px] font-mono text-[8px] font-extrabold text-[#FEF08A]">
                    {game.badge}
                  </span>
                )}
                <span className="absolute bottom-0.5 left-0.5 rounded bg-[#E81C7A]/90 px-1 py-[1px] font-mono text-[8px] font-bold text-white">
                  {game.minBet}+
                </span>
              </div>
              <span className="w-full truncate text-[11px] font-semibold text-[#F5E9FF] group-hover:text-[#FEF08A]">
                {game.shortLabel ?? game.name}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  if (variant === 'inline') {
    return content;
  }

  return (
    <div
      className="fixed inset-0 z-[58] flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Game Center"
    >
      <div className="w-full max-w-xl">{content}</div>
    </div>
  );
}
