import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Blog collection — posts live in src/blog as .md / .mdx files.
const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    image: z.string(),
    date: z.coerce.date(),
    author: z.string(),
    category: z.string(),
  }),
});

export const collections = { blog };
