import Papa from 'papaparse';
import { CSVNode, CSVRelationship } from '@/schemas';
import { NodesArraySchema, RelationshipsArraySchema } from '@/schemas';

export interface ParseResult<T> {
  data: T;
  errors: Papa.ParseError[];
  meta: Papa.ParseMeta;
}

export const parseCSVString = <T>(
  csvContent: string,
  config?: Papa.ParseConfig<T>
): Promise<ParseResult<T[]>> => {
  return new Promise((resolve) => {
    const parseConfig: Papa.ParseConfig<T> = {
      header: true,
      dynamicTyping: false,
      skipEmptyLines: true,
      transformHeader: (header) => header.trim(),
      transform: (value) => (typeof value === 'string' ? value.trim() : value),
      complete: (results) => {
        resolve({
          data: results.data,
          errors: results.errors,
          meta: results.meta,
        });
      },
      ...config,
    };

    try {
      Papa.parse<T>(csvContent, parseConfig);
    } catch (error) {
      resolve({
        data: [] as T[],
        errors: [
          {
            type: 'FieldMismatch' as const,
            code: 'TooFewFields' as const,
            message:
              error instanceof Error ? error.message : 'Parse error occurred',
          },
        ],
        meta: {} as Papa.ParseMeta,
      });
    }
  });
};

export const parseCSVFile = <T>(
  file: File,
  config?: Papa.ParseLocalConfig<T, File>
): Promise<ParseResult<T[]>> => {
  return new Promise((resolve) => {
    const parseConfig: Papa.ParseLocalConfig<T, File> = {
      header: true,
      dynamicTyping: false,
      skipEmptyLines: true,
      transformHeader: (header) => header.trim(),
      transform: (value) => (typeof value === 'string' ? value.trim() : value),
      complete: (results) => {
        resolve({
          data: results.data,
          errors: results.errors,
          meta: results.meta,
        });
      },
      error: (error) => {
        resolve({
          data: [] as T[],
          errors: [
            {
              type: 'FieldMismatch' as const,
              code: 'TooFewFields' as const,
              message:
                error instanceof Error
                  ? error.message
                  : 'File parse error occurred',
            },
          ],
          meta: {} as Papa.ParseMeta,
        });
      },
      ...config,
    };

    Papa.parse<T, File>(file, parseConfig);
  });
};

export const loadNodesFromCSV = async (
  csvPath: string
): Promise<ParseResult<CSVNode[]>> => {
  try {
    const response = await fetch(csvPath);
    if (!response.ok) {
      throw new Error(`Failed to fetch ${csvPath}: ${response.statusText}`);
    }
    const csvContent = await response.text();
    const result = await parseCSVString(csvContent);

    const validation = NodesArraySchema.safeParse(result.data);
    if (!validation.success) {
      const parseErrors: Papa.ParseError[] = validation.error.issues.map(
        (issue, index) => ({
          type: 'FieldMismatch' as const,
          code: 'TooFewFields' as const,
          message: `Row ${index}: ${issue.path.join('.')} - ${issue.message}`,
          row: index,
        })
      );

      return {
        data: [],
        errors: [...result.errors, ...parseErrors],
        meta: result.meta,
      };
    }

    return {
      data: validation.data,
      errors: result.errors,
      meta: result.meta,
    };
  } catch (error) {
    return {
      data: [],
      errors: [
        {
          type: 'FieldMismatch' as const,
          code: 'TooFewFields' as const,
          message:
            error instanceof Error ? error.message : 'Unknown error occurred',
          row: 0,
        },
      ],
      meta: {} as Papa.ParseMeta,
    };
  }
};

export const loadRelationshipsFromCSV = async (
  csvPath: string
): Promise<ParseResult<CSVRelationship[]>> => {
  try {
    const response = await fetch(csvPath);
    if (!response.ok) {
      throw new Error(`Failed to fetch ${csvPath}: ${response.statusText}`);
    }
    const csvContent = await response.text();
    const result = await parseCSVString(csvContent);

    const validation = RelationshipsArraySchema.safeParse(result.data);
    if (!validation.success) {
      const parseErrors: Papa.ParseError[] = validation.error.issues.map(
        (issue, index) => ({
          type: 'FieldMismatch' as const,
          code: 'TooFewFields' as const,
          message: `Row ${index}: ${issue.path.join('.')} - ${issue.message}`,
          row: index,
        })
      );

      return {
        data: [],
        errors: [...result.errors, ...parseErrors],
        meta: result.meta,
      };
    }

    return {
      data: validation.data,
      errors: result.errors,
      meta: result.meta,
    };
  } catch (error) {
    return {
      data: [],
      errors: [
        {
          type: 'FieldMismatch' as const,
          code: 'TooFewFields' as const,
          message:
            error instanceof Error ? error.message : 'Unknown error occurred',
          row: 0,
        },
      ],
      meta: {} as Papa.ParseMeta,
    };
  }
};

export const validateCSVData = (nodes: unknown[], relationships: unknown[]) => {
  const nodeValidation = NodesArraySchema.safeParse(nodes);
  const relationshipValidation =
    RelationshipsArraySchema.safeParse(relationships);

  const errors: string[] = [];

  if (!nodeValidation.success) {
    errors.push(
      ...nodeValidation.error.issues.map(
        (issue) =>
          `Nodes validation: ${issue.path.join('.')} - ${issue.message}`
      )
    );
  }

  if (!relationshipValidation.success) {
    errors.push(
      ...relationshipValidation.error.issues.map(
        (issue) =>
          `Relationships validation: ${issue.path.join('.')} - ${issue.message}`
      )
    );
  }

  if (nodeValidation.success && relationshipValidation.success) {
    const nodeIds = new Set(nodeValidation.data.map((node) => node.node_id));

    const orphanRelationships = relationshipValidation.data.filter(
      (rel) => !nodeIds.has(rel.parent_id) || !nodeIds.has(rel.child_id)
    );

    if (orphanRelationships.length > 0) {
      errors.push(
        `Found ${orphanRelationships.length} relationships referencing non-existent nodes`
      );
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    nodes: nodeValidation.success ? nodeValidation.data : [],
    relationships: relationshipValidation.success
      ? relationshipValidation.data
      : [],
  };
};
