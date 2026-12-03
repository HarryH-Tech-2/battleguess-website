import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { analytics } from '../../utils/analytics';

interface ChallengeFriendButtonProps {
  /** The /s/ link to hand out. */
  url: string;
  /** Message that goes with the link in the share sheet. */
  text: string;
  /** Analytics label for where the button sits. */
  source: string;
  label?: string;
  sublabel?: string;
  className?: string;
}

/**
 * Hands out a challenge link. In chat apps the link unfurls into a preview
 * card with the player's score (api/og.ts). Mobile gets the native share
 * sheet; desktop copies the link.
 */
export function ChallengeFriendButton({
  url,
  text,
  source,
  label = 'Challenge a friend',
  sublabel,
  className = '',
}: ChallengeFriendButtonProps) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

  useEffect(() => {
    if (status === 'idle') return;
    const id = setTimeout(() => setStatus('idle'), 2400);
    return () => clearTimeout(id);
  }, [status]);

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'BattleGuess challenge', text, url });
        analytics.challengeLinkShared(source, 'native');
        return;
      } catch (e) {
        if ((e as DOMException)?.name === 'AbortError') return; // closed the sheet
      }
    }
    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
      analytics.challengeLinkShared(source, 'copy');
      setStatus('copied');
    } catch {
      setStatus('failed');
    }
  }

  return (
    <motion.button
      type="button"
      onClick={share}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`relative w-full overflow-hidden rounded-xl px-5 py-3.5 text-white shadow-lg transition-colors ${
        status === 'copied' ? 'bg-green-600' : status === 'failed' ? 'bg-red-500' : 'bg-gradient-to-r from-rose-600 via-red-600 to-orange-500 shadow-red-500/30'
      } ${className}`}
    >
      {status === 'idle' && (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-[-20deg]"
          animate={{ left: ['-35%', '135%'] }}
          transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 1.5, ease: 'easeInOut' }}
        />
      )}
      <span className="relative flex items-center justify-center gap-2 font-bold text-base">
        <span aria-hidden>⚔️</span>
        {status === 'copied' ? 'Link copied. Send it to a friend!' : status === 'failed' ? 'Copy failed' : label}
      </span>
      {sublabel && status === 'idle' && (
        <span className="relative block text-xs font-medium text-white/85 mt-0.5">{sublabel}</span>
      )}
    </motion.button>
  );
}
