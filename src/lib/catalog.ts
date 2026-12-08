import { getCollection, type CollectionEntry } from 'astro:content';

export interface Tool {
  entry: CollectionEntry<'projects'>;
  /** Reference number, as in a parts list: family.tool, e.g. 1.2 */
  pos: string;
}

export interface Family {
  entry: CollectionEntry<'families'>;
  pos: string;
  tools: Tool[];
}

/** Families and their tools, in display order, with their reference numbers. */
export async function getCatalog(): Promise<Family[]> {
  const families = (await getCollection('families')).sort((a, b) => a.data.order - b.data.order);
  const projects = (await getCollection('projects')).sort((a, b) => a.data.order - b.data.order);

  return families.map((family, familyIndex) => {
    const pos = String(familyIndex + 1);
    const tools = projects
      .filter((project) => project.data.family.id === family.id)
      .map((entry, toolIndex) => ({ entry, pos: `${pos}.${toolIndex + 1}` }));
    return { entry: family, pos, tools };
  });
}

export async function getFamily(id: string): Promise<Family> {
  const family = (await getCatalog()).find((candidate) => candidate.entry.id === id);
  if (!family) throw new Error(`Unknown product family: ${id}`);
  return family;
}

export function familyHref(family: Family): string {
  return `/products/${family.entry.id}/`;
}

/** Status as shown on the site, stated from facts: the status field, then whether a store lists the tool. */
export function statusOf(tool: Tool): string {
  const { status, channels } = tool.entry.data;
  if (status === 'beta') return 'Beta';
  if (status === 'source-only') return 'Build from source';
  return channels.length > 0 ? 'Published' : 'Set up from the repository';
}
