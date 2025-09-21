import { z } from 'zod';

export const NodeTypeSchema = z.enum(['Feature', 'User Story', 'Task']);
export const NodeStatusSchema = z.enum(['Backlog', 'To Do', 'In Progress', 'In Review', 'Done']);

export const CSVNodeSchema = z.object({
  node_id: z.string(),
  name: z.string().min(1, 'Name is required'),
  type: NodeTypeSchema,
  status: NodeStatusSchema,
  description: z.string(),
  start_date: z.string(),
  end_date: z.string(),
});

export const CSVRelationshipSchema = z.object({
  parent_id: z.string(),
  child_id: z.string(),
});

type TreeNodeType = {
  id: string;
  name: string;
  type: z.infer<typeof NodeTypeSchema>;
  status: z.infer<typeof NodeStatusSchema>;
  description: string;
  startDate: string;
  endDate: string;
  parentId?: string | null;
  children?: TreeNodeType[];
};

export const TreeNodeSchema: z.ZodType<TreeNodeType> = z.object({
  id: z.string(),
  name: z.string().min(1, 'Name is required'),
  type: NodeTypeSchema,
  status: NodeStatusSchema,
  description: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  parentId: z.string().nullable().optional(),
  children: z.array(z.lazy(() => TreeNodeSchema)).optional(),
});

export const CreateNodeInputSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  type: NodeTypeSchema,
  status: NodeStatusSchema,
  description: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  parentId: z.string().nullable().optional(),
});

export const UpdateNodeInputSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  type: NodeTypeSchema,
  status: NodeStatusSchema,
  description: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  parentId: z.string().nullable().optional(),
}).partial();

export const NodesArraySchema = z.array(CSVNodeSchema);
export const RelationshipsArraySchema = z.array(CSVRelationshipSchema);

export type NodeType = z.infer<typeof NodeTypeSchema>;
export type NodeStatus = z.infer<typeof NodeStatusSchema>;
export type CSVNode = z.infer<typeof CSVNodeSchema>;
export type CSVRelationship = z.infer<typeof CSVRelationshipSchema>;
export type TreeNode = z.infer<typeof TreeNodeSchema>;
export type CreateNodeInput = z.infer<typeof CreateNodeInputSchema>;
export type UpdateNodeInput = z.infer<typeof UpdateNodeInputSchema>;