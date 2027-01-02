/**
 * A line from Scripture or a Father on the page a reader writes on: the card
 * it is in the feed (../feed/PostWords.tsx), its words whole in the serif they
 * are read in and where they are from under them. It is Purify's, from the
 * library, so it is shown here and not changed; and its two buttons, to read
 * it there and to share it as a picture, wait for the post itself.
 */
export function LineCard({ text, source }: { text: string | null; source: string | null }) {
  return (
    <figure data-compose-card="" className="ui-card">
      <blockquote>
        <p dir="auto" className="post-words whitespace-pre-line !font-serif [--lead:1.5]">
          {text}
        </p>
      </blockquote>
      <figcaption className="ui-line mt-2">{source}</figcaption>
    </figure>
  );
}
