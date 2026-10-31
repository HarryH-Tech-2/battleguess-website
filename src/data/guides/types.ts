/**
 * Long-form guides ("/guides/..."). These are the strongest articles from the
 * old blog, re-edited with a byline, a last-updated date, a sources list and
 * links into the battle encyclopedia.
 *
 * Inline link syntax inside `content`, `bullets` and FAQ answers:
 *   [label](battle:14)        -> the encyclopedia page for battle id 14
 *   [label](/collections/x)   -> an internal route
 *   [label](https://...)      -> an external source (opens in a new tab)
 * Paragraphs are separated by a blank line ("\n\n").
 */

export interface GuideSection {
  heading: string;
  content: string;
  bullets?: string[];
  /** Render bullets as a numbered list (rankings, step sequences). */
  ordered?: boolean;
}

export interface GuideFaq {
  question: string;
  answer: string;
}

export interface GuideSource {
  title: string;
  url: string;
  /** Short note on what the source is good for. */
  note?: string;
}

export interface Guide {
  slug: string;
  title: string;
  /** Search-result title when it should differ from the on-page heading
      (worded the way people search). Falls back to `title`. */
  seoTitle?: string;
  /** Meta description and card blurb, 150 characters or fewer. */
  description: string;
  /** ISO date first published (kept from the original blog post). */
  datePublished: string;
  /** ISO date of the last substantive edit. */
  dateModified: string;
  readTime: string;
  tags: string[];
  /** Hero image under /guides/, 1024px wide, with alt text. */
  image: string;
  imageAlt: string;
  /** Three to five one-line takeaways shown at the top. */
  keySummary: string[];
  /** Direct-answer lead paragraph, 40 to 80 words, shown under the title. */
  lead: string;
  sections: GuideSection[];
  faqs: GuideFaq[];
  sources: GuideSource[];
  /** Battles featured in the guide; rendered as cards linking to the encyclopedia. */
  relatedBattleIds: number[];
}
