// Only needed when running a memory review or importing WikiCore.
import { z } from 'zod';

export const replySchema = z.object({
  changes: z.array(z.object({
    key: z.string().trim().min(1), after: z.string().trim().default(''), reason: z.string().trim().min(1),
    duplicateOf: z.string().trim().min(1).optional(),
    evidence: z.number().int().nonnegative(), quote: z.string().trim().min(1),
  })).default([]),
  search: z.array(z.string().trim().min(1)).default([]),
  floors: z.array(z.number().int().nonnegative()).default([]),
});

export const callsSchema=z.array(z.object({
  id:z.string().min(1),type:z.literal('function'),function:z.object({
    name:z.enum(['search_history','read_floors']),arguments:z.string(),
  }),
})).min(1);
export type ReviewCalls = z.infer<typeof callsSchema>;

export const wikiHeader=z.object({
  schema:z.literal('st-wikicore-export-v1'),mode:z.enum(['full','wiki-only']),
  vaultId:z.string(),compiledThrough:z.number().int().nonnegative(),
  rawCount:z.number().int().nonnegative(),wikiCount:z.number().int().positive(),
});

export const loops=z.object({items:z.array(z.object({
  id:z.string().min(1),text:z.string().min(1),progressNote:z.string().optional(),pinned:z.boolean().optional(),
  kind:z.enum(['promise','foreshadow']),status:z.enum(['open','progressed','resolved','expired','dormant']),
  scope:z.enum(['immediate','arc','long_term']),
}))});
