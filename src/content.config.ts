import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

const httpsUrl = z.url({ protocol: /^https$/ });

const families = defineCollection({
  loader: file('src/content/families.yaml'),
  schema: z.object({
    name: z.string(),
    pitch: z.string().max(200),
    audience: z.string(),
    order: z.number().int(),
    lead: reference('projects'),
    example: z.object({
      caption: z.string(),
      code: z.string(),
    }),
    notes: z.array(z.string()).default([]),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/projects' }),
  schema: z.object({
    name: z.string(),
    /** What the deliverable is: command line, extension, plugin. */
    form: z.string(),
    family: reference('families'),
    pitch: z.string().max(200),
    install: z.string().optional(),
    repo: z.string().regex(/^matinfo-tech\/[A-Za-z0-9._-]+$/),
    docs: httpsUrl.optional(),
    license: z.enum(['MIT', 'GPL-3.0']),
    status: z.enum(['stable', 'beta', 'source-only']).default('stable'),
    note: z.string().optional(),
    channels: z
      .array(
        z.object({
          kind: z.enum(['npm', 'pypi', 'vscode', 'openvsx', 'homebrew', 'chrome', 'firefox']),
          url: httpsUrl,
        }),
      )
      .default([]),
    order: z.number().int(),
  }),
});

export const collections = { families, projects };
