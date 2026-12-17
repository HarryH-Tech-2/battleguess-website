# Daily leaderboard page and previous guesses: design

Date: 2026-12-13
Status: approved and built 2026-12-13

## Intent

Requested: "Add a leaderboard" and "add ability to see previous guesses (during current session)
under current one in game on individual questions". The owner chose to build the leaderboard on the
Daily Challenge. No further reason was given. Everything not attributed to the owner here is a
proposal.

Today's top 10 exists, but only inside the Daily Challenge, and it covers one day. A wrong guess
disappears as soon as it is submitted.

## Approaches

Leaderboard:
1. **Daily Challenge results (owner's pick).** Uses `daily_results`, so it has history at launch.
   Everyone plays the same battles once a day. Only ranks daily play.
2. Every mode. Ranks more play, but starts empty, needs new score submission from the client, and
   scores from unlimited replays are easy to farm or fake.

Previous guesses (proposal):
1. **Keep the list in the guess input component.** It already remounts for each battle, so the list
   clears itself.
2. Keep it in the game state. Only worth it if guesses were needed on the result screen or after a
   reload; they are not.

## Leaderboard

- New page at `/leaderboard` (also `/fr`, `/es`) with three tabs: Today, This week, All time.
- Today ranks by that day's score. This week (Monday to Sunday) and All time rank by **total** daily
  points, so playing more days helps. Ties: more correct answers first.
- If one account has two results for a day (two browsers), only the best counts.
- Each row: rank, avatar, name, days played (week and all time), correct answers, points.
- Top 50. A signed-in player outside it sees their own row below the list.
- (Changed 2026-12-17: players without an account are listed as "Guest", and the page opens on This week.)
- Signed-in players only, as on the current daily board. Signed-out visitors see a sign-up prompt.
- Names use the existing `displayName` shortening.
- Loading, empty and "couldn't load, try again" states. A "Play today's daily" button.
- Links from the main menu, the content-page menu, the footer, and the board on the daily result screen.
- Server: extend `GET /api/daily/leaderboard` with `period=day|week|all`. Requests without `period`
  keep today's response, so the daily result screen is unaffected. No schema change.
- The week is worked out from the visitor's local date, as the daily already does.
- Sitemap, prerender, Vercel rewrite and page metadata, as for other pages.
- Correct FAQ answers 7, 8 and 10 in all three languages: they describe an all-mode board and a
  display-name setting that do not match how it works.

## Previous guesses

- Wrong guesses for the current battle appear under the input, newest first, and clear on the next one.
- Covers every mode with a typed answer. Map mode allows one guess, so it is unchanged.
- Year mode keeps the existing direction hint ("A bit later...") beside each guess.
- Repeating a guess moves it to the top instead of listing it twice.
- Not saved: a reload clears it. No effect on scoring.
- The "Not quite!" message is positioned over the space below the input today; it moves into normal
  flow so it cannot overlap the list.

## Non-goals

Ranking other modes, friends or private boards, prizes, notifications, new anti-cheat beyond the
existing score validation.

## Checks

- Tests for ranking, week boundaries (including year end), ties, own row outside the top 50, and
  `period` validation; tests for the guess list rules.
- Run the SQL against a non-production Postgres, not only mocks.
- Look at both features in a browser at phone and desktop widths.
