import { useQuery } from '@tanstack/react-query';
import { loadNodesFromCSV, loadRelationshipsFromCSV, validateCSVData } from '@/lib/services/csvParser';
import { buildTreeFromCSVData } from '@/lib/services/treeBuilder';
import { useTreeStore } from '@/lib/stores/treeStore';

interface InitialDataResult {
  success: boolean;
  nodes: number;
  relationships: number;
  rootNodes: number;
  orphanNodes: number;
  cycles: number;
  errors: string[];
}

export const useInitialDataLoad = () => {
  const { nodes, hasHydrated, setNodes, setLoading, setError } = useTreeStore();

  return useQuery({
    queryKey: ['initial-tree-data'],
    enabled: hasHydrated, // Only run query after store has hydrated
    queryFn: async (): Promise<InitialDataResult> => {
      try {
        setLoading(true);
        setError(null);

        // Check if we already have persisted data (only after hydration)
        // Only skip loading if we have actual nodes (more than 0)
        // BUT always load if localStorage is empty (indicates a reset)
        const hasPersistedData = typeof window !== 'undefined' &&
          localStorage.getItem('tree-storage') !== null;

        if (hasHydrated && Object.keys(nodes).length > 0 && hasPersistedData) {
          const existingNodeCount = Object.keys(nodes).length;
          setLoading(false);
          return {
            success: true,
            nodes: existingNodeCount,
            relationships: 0,
            rootNodes: 0,
            orphanNodes: 0,
            cycles: 0,
            errors: [] // No errors when using persisted data
          };
        }


        const [nodesResult, relationshipsResult] = await Promise.all([
          loadNodesFromCSV('/data/nodes.csv'),
          loadRelationshipsFromCSV('/data/relationships.csv')
        ]);

        const allErrors: string[] = [];

        if (nodesResult.errors.length > 0) {
          allErrors.push(...nodesResult.errors.map(err => `Nodes CSV: ${err.message}`));
        }

        if (relationshipsResult.errors.length > 0) {
          allErrors.push(...relationshipsResult.errors.map(err => `Relationships CSV: ${err.message}`));
        }

        if (nodesResult.data.length === 0 && relationshipsResult.data.length === 0) {
          throw new Error('No valid data found in CSV files');
        }

        const validation = validateCSVData(nodesResult.data, relationshipsResult.data);
        if (!validation.isValid) {
          allErrors.push(...validation.errors);
        }

        const treeResult = buildTreeFromCSVData(validation.nodes, validation.relationships);

        if (treeResult.cycles.length > 0) {
          allErrors.push(`Detected and resolved ${treeResult.cycles.length} circular dependencies`);
        }

        if (treeResult.orphanNodeIds.length > 0) {
          allErrors.push(`Found ${treeResult.orphanNodeIds.length} orphan nodes (treated as root nodes)`);
        }

        setNodes(treeResult.nodes);

        if (allErrors.length > 0) {
          setError(`Data loaded with warnings: ${allErrors.join('; ')}`);
        }

        return {
          success: true,
          nodes: treeResult.nodes.length,
          relationships: validation.relationships.length,
          rootNodes: treeResult.rootNodeIds.length,
          orphanNodes: treeResult.orphanNodeIds.length,
          cycles: treeResult.cycles.length,
          errors: allErrors
        };

      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
        setError(errorMessage);

        return {
          success: false,
          nodes: 0,
          relationships: 0,
          rootNodes: 0,
          orphanNodes: 0,
          cycles: 0,
          errors: [errorMessage]
        };
      } finally {
        setLoading(false);
      }
    },
    retry: 1,
    retryDelay: 1000,
    staleTime: Infinity, // Data doesn't change once loaded
    gcTime: 1000 * 60 * 60, // Keep in cache for 1 hour
  });
};

export const useDataHealth = () => {
  const { data, isLoading, error } = useInitialDataLoad();

  return {
    isLoading,
    hasError: !!error,
    error,
    isLoaded: !!data?.success,
    stats: data ? {
      totalNodes: data.nodes,
      totalRelationships: data.relationships,
      rootNodes: data.rootNodes,
      orphanNodes: data.orphanNodes,
      circularDependencies: data.cycles,
      warnings: data.errors.length
    } : null
  };
};