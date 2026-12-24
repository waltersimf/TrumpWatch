import { describe, expect, it } from "vitest";
import { parseFeed, toNewsItem } from "./news";

const RSS = `<?xml version="1.0"?><rss version="2.0"><channel><title>Feed</title>
<item><title><![CDATA[Trump &#8216;wins&#8217; &amp; loses]]></title><link>https://news.org/a</link>
<description>&lt;p&gt;A &lt;b&gt;bold&lt;/b&gt; claim&lt;/p&gt;</description><pubDate>Wed, 23 Dec 2026 15:53:30 +0000</pubDate></item>
<item><title>No date</title><link>https://news.org/b</link></item></channel></rss>`;
const ATOM = `<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>Trump and Congress</title>
<link rel="enclosure" href="https://news.org/image"/><link rel="alternate" href="https://news.org/c"/>
<published>2026-12-22T16:31:46Z</published><updated>2026-12-23T00:00:00Z</updated><summary>Short text</summary></entry></feed>`;

describe("feed parsing", () => {
  it("reads RSS as plain text and skips items without a date", () => {
    expect(parseFeed(RSS)).toEqual([
      {
        title: "Trump ‘wins’ & loses",
        description: "A bold claim",
        url: "https://news.org/a",
        publishedAt: new Date("2026-12-23T15:53:30Z"),
      },
    ]);
  });

  it("reads Atom, using the article link and the publication date", () => {
    expect(parseFeed(ATOM)).toMatchObject([
      { url: "https://news.org/c", description: "Short text", publishedAt: new Date("2026-12-22T16:31:46Z") },
    ]);
  });

  it("drops the teaser for headline-only sources and shortens long ones", () => {
    expect(parseFeed(RSS, { headlinesOnly: true })[0].description).toBeNull();
    const long = ATOM.replace("Short text", "word ".repeat(200));
    expect(parseFeed(long)[0].description!.length).toBeLessThanOrEqual(281);
  });

  it("describes presidential documents", () => {
    const document = {
      title: "Protecting Something",
      html_url: "https://www.federalregister.gov/d/1",
      publication_date: "2026-12-15",
      signing_date: "2026-12-09",
      subtype: "Executive Order",
      executive_order_number: "14442",
    };
    expect(toNewsItem(document)).toMatchObject({
      title: "Executive Order 14442: Protecting Something",
      description: "Signed by President Donald Trump on December 9, 2026.",
    });
    expect(toNewsItem({ ...document, signing_date: null, executive_order_number: null }).description).toBe(
      "Signed by President Donald Trump."
    );
  });
});
