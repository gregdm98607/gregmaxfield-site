// Canonical schema.org entity data + JSON-LD node builders.
// Single source of truth for structured data (SEO-01, SEO-02, LLM-01, LLM-03).
// Nodes are emitted as a @graph by BaseHead via StructuredData.astro; cross-node
// references use @id so entities are stated once and linked everywhere.

import { SITE_TITLE, SITE_DESCRIPTION } from '../consts';
import { buyTlc } from './buy';

export const SITE_URL = 'https://www.gregmaxfield.com';
export const AMAZON_URL =
	'https://www.amazon.com/dp/B0H7F3XY9F';
// Hardcover edition (its own ASIN, W-CMO-439 / W-CTO-943).
export const HARDCOVER_URL = 'https://www.amazon.com/dp/B0H7J272GD';
// Kindle edition (its own ASIN).
export const KINDLE_URL = 'https://www.amazon.com/dp/B0H7FPRFP3';

// Stable @id anchors reused across nodes.
export const ORG_ID = `${SITE_URL}/#org`;
export const PERSON_ID = `${SITE_URL}/#greg`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const BOOK_ID = `${SITE_URL}/the-lund-covenant#book`;

// LLM-03 — cross-web identity links for entity disambiguation.
// TODO(Q4): add Amazon author page + Goodreads author page URLs once confirmed.
export const AUTHOR_SAME_AS: string[] = [
	'https://gregmaxfield.substack.com',
	'https://x.com/Greg_Maxfield5',
	// 'https://www.amazon.com/author/...',    // TODO(Q4)
	// 'https://www.goodreads.com/author/...',  // TODO(Q4)
];

type Node = Record<string, unknown>;

/** Silver Sage Media — publisher/org, referenced by @id everywhere. */
export const organizationNode = (): Node => ({
	'@type': 'Organization',
	'@id': ORG_ID,
	name: 'Silver Sage Media, LLC',
	url: SITE_URL,
});

/** Sitewide WebSite node. */
export const websiteNode = (): Node => ({
	'@type': 'WebSite',
	'@id': WEBSITE_ID,
	url: SITE_URL,
	name: SITE_TITLE,
	description: SITE_DESCRIPTION,
	publisher: { '@id': ORG_ID },
});

/** Greg Maxfield — Person. Emit on /about and homepage. */
export const personNode = (): Node => ({
	'@type': 'Person',
	'@id': PERSON_ID,
	name: 'Greg Maxfield',
	url: `${SITE_URL}/about`,
	image: `${SITE_URL}/images/greg-headshot.jpg`,
	jobTitle: 'Author',
	description:
		'Author of literary fiction rooted in the American West. A native of Emery County, Utah, ' +
		'he spent three decades in the energy industry before turning full-time to writing.',
	worksFor: { '@id': ORG_ID },
	sameAs: AUTHOR_SAME_AS,
});

/** The Lund Covenant — Book. Emit on /the-lund-covenant. */
export const bookNode = (): Node => ({
	'@type': 'Book',
	'@id': BOOK_ID,
	name: 'The Lund Covenant',
	author: { '@id': PERSON_ID },
	publisher: { '@id': ORG_ID },
	url: `${SITE_URL}/the-lund-covenant`,
	image: `${SITE_URL}/images/tlc-cover-front.jpg`,
	inLanguage: 'en',
	genre: 'Literary Fiction',
	datePublished: '2026-06-30',
	abstract:
		'A photojournalist returns to Castle Dale, Utah after his father’s death and uncovers a ' +
		'hidden network of desert humanitarian aid that someone has methodically destroyed. A novel ' +
		'about moral inheritance, complicity, and bearing witness.',
	// Default offer at the work level. Price removed 2026-11-20 pending CRO confirmation of
	// per-format ISBN + price (W-CMO-439 s2 item 3, W-CTO-943).
	offers: {
		'@type': 'Offer',
		url: AMAZON_URL,
		availability: 'https://schema.org/InStock',
	},
	// Per-format editions (SEO-01 Book ISBNs). Kindle uses an ASIN, not an ISBN.
	workExample: [
		{
			'@type': 'Book',
			'@id': `${SITE_URL}/the-lund-covenant#hardcover`,
			name: 'The Lund Covenant (Hardcover)',
			bookFormat: 'https://schema.org/Hardcover',
			isbn: '979-8234136527',
			inLanguage: 'en',
			author: { '@id': PERSON_ID },
			offers: {
				'@type': 'Offer',
				url: HARDCOVER_URL,
				availability: 'https://schema.org/InStock',
			},
		},
		{
			'@type': 'Book',
			'@id': `${SITE_URL}/the-lund-covenant#paperback`,
			name: 'The Lund Covenant (Paperback)',
			bookFormat: 'https://schema.org/Paperback',
			isbn: '979-8185358207',
			inLanguage: 'en',
			author: { '@id': PERSON_ID },
			offers: {
				'@type': 'Offer',
				url: AMAZON_URL,
				availability: 'https://schema.org/InStock',
			},
		},
		{
			'@type': 'Book',
			'@id': `${SITE_URL}/the-lund-covenant#kindle`,
			name: 'The Lund Covenant (Kindle Edition)',
			bookFormat: 'https://schema.org/EBook',
			inLanguage: 'en',
			author: { '@id': PERSON_ID },
			offers: {
				'@type': 'Offer',
				url: KINDLE_URL,
				availability: 'https://schema.org/InStock',
			},
		},
	],
});

export interface BlogPostingInput {
	url: string;
	title: string;
	description: string;
	datePublished: string; // ISO
	dateModified?: string; // ISO
	image?: string;
}

/** BlogPosting/Article node for a blog post (SEO-02). */
export const blogPostingNode = (post: BlogPostingInput): Node => ({
	'@type': 'BlogPosting',
	'@id': `${post.url}#article`,
	headline: post.title,
	description: post.description,
	datePublished: post.datePublished,
	dateModified: post.dateModified ?? post.datePublished,
	author: { '@id': PERSON_ID },
	publisher: { '@id': ORG_ID },
	image: post.image ?? `${SITE_URL}/images/og-image.png`,
	mainEntityOfPage: post.url,
	url: post.url,
});

export interface FaqItem {
	question: string;
	answer: string;
	/** Visible-only links under the answer (not in the FAQPage JSON-LD). W-CMO-282 / W-CTO-672. */
	links?: { label: string; href: string }[];
}

/** FAQPage node (LLM-01). */
export const faqNode = (items: FaqItem[]): Node => ({
	'@type': 'FAQPage',
	mainEntity: items.map((it) => ({
		'@type': 'Question',
		name: it.question,
		acceptedAnswer: { '@type': 'Answer', text: it.answer },
	})),
});

// W-CTO-1224: single switch for WFSA tense (false = 'Coming' copy). Flip to true with the Ch01 URL in index.astro.
export const WFSA_LIVE = false;

// Shared FAQ content — reused by the visible FAQ block AND the FAQPage JSON-LD
// so the two never drift (LLM-01 acceptance criterion).
export const FAQ_ITEMS: FaqItem[] = [
	{
		question: 'Who is Greg Maxfield?',
		answer:
			'Greg Maxfield is an author of literary fiction rooted in the American West and a native of ' +
			'Emery County, Utah. After three decades in the energy industry he turned full-time to writing. ' +
			'His first novel is The Lund Covenant; his second, Winter Fire, Summer Ash, is ' + (WFSA_LIVE ? 'running now' : 'coming') + ' as a free serial.',
	},
	{
		question: 'What is Winter Fire, Summer Ash?',
		answer:
			'A novel set in Emery County, Utah, told in two voices, one of them a podcaster named Lisa. ' +
			'It will be published free on The Unfolding Plot, two chapters a week, on Tuesdays and Fridays at 7:00 a.m. Pacific.',
	},
	{
		question: 'How do I read it?',
		answer:
			WFSA_LIVE
				? 'Start with Chapter 1 on The Unfolding Plot and subscribe free to get each new chapter by email. ' +
				  'Every chapter stays in the archive, in order.'
				: 'Subscribe free on The Unfolding Plot to get Chapter 1 by email when it publishes.',
	},
	{
		question: 'Will Winter Fire, Summer Ash be a book?',
		answer: 'Yes. Join the waitlist and you will get one email when it is ready.',
	},
	{
		question: 'What is The Lund Covenant about?',
		answer:
			'A photojournalist returns to Castle Dale, Utah after his father\u2019s death and uncovers a ' +
			'hidden network of desert humanitarian aid that someone has methodically destroyed. It is a ' +
			'novel about moral inheritance, complicity, and bearing witness.',
	},
	{
		question: 'Where is Castle Dale, Utah?',
		answer:
			'Castle Dale is a small town in Emery County, in the high desert of central Utah \u2014 the ' +
			'landscape where The Lund Covenant is set and where the author grew up.',
	},
	{
		question: 'Where can I buy The Lund Covenant?',
		answer:
			'Paperback, hardcover and Kindle on Amazon. The whole novel can also be read free, chapter by chapter, on this site.',
		links: [
			{ label: 'Paperback', href: buyTlc('paperback', 'home-faq') },
			{ label: 'Kindle', href: buyTlc('kindle', 'home-faq') },
			{ label: 'Hardcover', href: buyTlc('hardcover', 'home-faq') },
			{ label: 'Read it free on this site', href: '/the-lund-covenant/read' },
		],
	},
];

// TLC page FAQ (CMO W-CMO-439 s3, copy word for word; no prices). Visible block on
// /the-lund-covenant and its FAQPage JSON-LD both read this list (W-CTO-943).
export const TLC_FAQ_ITEMS: FaqItem[] = [
	{
		question: 'What is The Lund Covenant about?',
		answer:
			"A photojournalist, Gill Lund, returns to Castle Dale, Utah, after his father's death. He finds that his father had been tending water caches for desert travelers in the San Rafael Swell, and that someone has been destroying them. It is a novel about moral inheritance, complicity and bearing witness.",
	},
	{
		question: 'What kind of book is it?',
		answer:
			'Literary fiction with a suspense spine, set in the high desert of Emery County, Utah. It is for readers of Kent Haruf and Wallace Stegner.',
	},
	{
		question: 'Which books is it like?',
		answer:
			"Kent Haruf's Plainsong, Ron Rash's Serena, Marilynne Robinson's Gilead and Paulette Jiles's News of the World.",
	},
	{
		question: 'How long is it, and what formats are there?',
		answer: 'About 82,000 words. It comes in paperback, hardcover and Kindle.',
	},
	{
		question: 'Where can I buy it?',
		answer: 'On Amazon, or from independent bookstores through Bookshop.org.',
	},
	{
		question: 'Who is the author?',
		answer:
			'Greg Maxfield writes literary fiction grounded in the American West. He grew up around Castle Dale, Utah, where his family helped settle the Emery County high desert.',
	},
];
