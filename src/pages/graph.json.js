import { getCollection } from 'astro:content';

export async function GET() {
	const wikis = await getCollection('wiki');

	// 1. 노드 생성 (각 위키 문서)
	const nodes = wikis.map((w) => ({
		id: w.id,
		title: w.data.title,
		category: w.data.category || 'General',
		url: `/wiki/${w.id}/`,
	}));

	const nodeIds = new Set(nodes.map((n) => n.id));
	const titleToId = new Map(nodes.map((n) => [n.title.toLowerCase(), n.id]));

	// 2. 엣지(연결선) 추출: [[문서제목 또는 id]] 및 (/wiki/id) 패턴 파싱
	const links = [];
	for (const w of wikis) {
		const body = w.body || '';
		const targets = new Set();

		// [[위키링크]] 패턴 추출
		const wikiLinkRegex = /\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g;
		let match;
		while ((match = wikiLinkRegex.exec(body)) !== null) {
			const rawTarget = match[1].trim();
			const matchedId = nodeIds.has(rawTarget)
				? rawTarget
				: titleToId.get(rawTarget.toLowerCase());
			if (matchedId && matchedId !== w.id) {
				targets.add(matchedId);
			}
		}

		// 일반 마크다운 링크 (/wiki/문서id) 패턴 추출
		const mdLinkRegex = /\]\(\/wiki\/([^\/\)\s]+)\/?\)/g;
		while ((match = mdLinkRegex.exec(body)) !== null) {
			const targetId = match[1].trim();
			if (nodeIds.has(targetId) && targetId !== w.id) {
				targets.add(targetId);
			}
		}

		for (const target of targets) {
			links.push({ source: w.id, target });
		}
	}

	return new Response(JSON.stringify({ nodes, links }), {
		headers: { 'Content-Type': 'application/json; charset=utf-8' },
	});
}
