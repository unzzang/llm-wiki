import { getCollection } from 'astro:content';
import { SITE_TITLE, SITE_DESCRIPTION } from '../consts';

export async function GET(context) {
	const blogs = await getCollection('blog');
	const wikis = await getCollection('wiki');
	const siteUrl = context.site ? context.site.toString().replace(/\/$/, '') : 'https://example.com';

	const lines = [
		`# ${SITE_TITLE}`,
		'',
		`> ${SITE_DESCRIPTION}`,
		'',
		'이 사이트는 개인 블로그 포스팅과 AI와 함께 구축하는 지식 베이스(LLM Wiki)로 구성되어 있습니다.',
		`- 전체 원문 버전: ${siteUrl}/llms-full.txt`,
		'',
		'## LLM Wiki (개념 및 지식 문서)',
		...wikis.map(
			(w) => `- [${w.data.title}](${siteUrl}/wiki/${w.id}/): ${w.data.summary}`
		),
		'',
		'## Blog (블로그 포스팅)',
		...blogs.map(
			(b) => `- [${b.data.title}](${siteUrl}/blog/${b.id}/): ${b.data.description}`
		),
	];

	return new Response(lines.join('\n'), {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
		},
	});
}
