/** Neutral silhouette for leaderboard players without an account. */
export function GuestAvatar({ className }: { className: string }) {
  return (
    <span aria-hidden="true" className={`flex shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-400 ${className}`}>
      <svg className="h-3/5 w-3/5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm0 2c-4.4 0-8 2.5-8 5.5V21h16v-1.5c0-3-3.6-5.5-8-5.5Z" />
      </svg>
    </span>
  );
}
