import { writeFile } from 'node:fs/promises';
import { ossPotluckProjects } from '../src/lib/secret/oss-potluck-projects.ts';

const manifestPath = 'src/lib/secret/oss-potluck-ogp.json';
const imageUrls = {};

for (const project of ossPotluckProjects) {
  try {
    const response = await fetch(project.projectUrl, {
      headers: { 'user-agent': 'Necoz OGP URL updater' },
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) throw new Error(`project page returned ${response.status}`);
    const html = await response.text();
    const tag = html.match(/<meta\b(?=[^>]*(?:property|name)=["']og:image["'])[^>]*>/i)?.[0];
    const content = tag?.match(/\bcontent=["']([^"']+)["']/i)?.[1];
    if (!content) {
      console.warn(`no og:image: ${project.name}`);
      continue;
    }
    imageUrls[project.projectUrl] = new URL(content, project.projectUrl).href;
  } catch (error) {
    console.warn(`${project.name}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

await writeFile(manifestPath, `${JSON.stringify(imageUrls, null, 2)}\n`);
console.log(`Saved ${Object.keys(imageUrls).length} project OGP URLs to ${manifestPath}`);
