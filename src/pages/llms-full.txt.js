import { getCollection } from 'astro:content';
import { SITE_TITLE, SITE_DESCRIPTION } from '../consts';

export async function GET(context) {
	const blogs = await getCollection('blog');
	const wikis = await getCollection('wiki');
	const siteUrl = context.site ? context.site.toString().replace(/\/$/, '') : 'https://example.com';

	const sections = [
		`# ${SITE_TITLE} - Full Content`,
		`> ${SITE_DESCRIPTION}`,
		'',
		'====================================',
		'# SECTION 1: LLM WIKI',
		'====================================',
		...wikis.map((w) => [
			`## ${w.data.title}`,
			`- URL: ${siteUrl}/wiki/${w.id}/`,
			`- Category: ${w.data.category}`,
			`- Summary: ${w.data.summary}`,
			'',
			w.body,
			'',
			'---',
		].join('\n')),
		'',
		'====================================',
		'# SECTION 2: BLOG POSTS',
		'====================================',
		...blogs.map((b) => [
			`## ${b.data.title}`,
			`- URL: ${siteUrl}/blog/${b.id}/`,
			`- Date: ${b.data.pubDate.toISOString().split('T')[0]}`,
			`- Description: ${b.data.description}`,
			'',
			b.body,
			'',
			'---',
		].join('\n')),
	];

	return new Response(sections.join('\n'), {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
		},
	});
}
