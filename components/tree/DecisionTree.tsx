'use client';

import { useMemo, useState, useRef } from 'react';
import { Tree, TreeApi } from 'react-arborist';
import { useQueryClient } from '@tanstack/react-query';
import { TreeNodeRenderer } from './TreeNodeRenderer';
import { NodeDetailsCard } from './NodeDetailsCard';
import { NodeFormModal } from '@/components/modals/NodeFormModal';
import { DeleteConfirmModal } from '@/components/modals/DeleteConfirmModal';
import { ResetConfirmModal } from '@/components/modals/ResetConfirmModal';
import { useTreeStore } from '@/lib/stores/treeStore';
import { useInitialDataLoad } from '@/lib/hooks/useInitialLoad';
import { TreeNode } from '@/schemas';
import { TREE_HEIGHT, TREE_INDENT, TREE_OVERSCAN_COUNT } from '@/lib/constants';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import {
  Loader2,
  AlertTriangle,
  Plus,
  Expand,
  Minimize2,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';

export function DecisionTree() {
  const treeRef = useRef<TreeApi<TreeNode> | null>(null);
  const queryClient = useQueryClient();

  const {
    nodes,
    rootNodes,
    selectedNodeId,
    isLoading: storeLoading,
    error: storeError,
    hasHydrated,
    toggleExpanded,
    setSelectedNode,
    updateNode,
    moveNode,
    resetToCSV,
  } = useTreeStore();

  const {
    data: loadResult,
    isLoading: queryLoading,
    error: queryError,
    refetch,
  } = useInitialDataLoad();

  // Modal states
  const [nodeFormModal, setNodeFormModal] = useState<{
    isOpen: boolean;
    mode: 'add' | 'edit';
    parentId?: string | null;
    nodeToEdit?: TreeNode | null;
  }>({
    isOpen: false,
    mode: 'add',
    parentId: null,
    nodeToEdit: null,
  });

  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    nodeToDelete: TreeNode | null;
  }>({
    isOpen: false,
    nodeToDelete: null,
  });

  const [isResetting, setIsResetting] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const isLoading = storeLoading || queryLoading || !hasHydrated;
  const error = storeError || queryError;

  const treeData = useMemo((): TreeNode[] => {
    // Create tree structure with proper referential equality
    const result = rootNodes
      .map((rootId) => nodes[rootId])
      .filter((node): node is TreeNode => Boolean(node));

    // Add a spacer node at the end to provide space for selection borders
    if (result.length > 0) {
      result.push({
        id: '__spacer__',
        name: '',
        type: 'Task' as const,
        status: 'Backlog' as const,
        description: '',
        startDate: '',
        endDate: '',
        parentId: null,
        children: []
      });
    }

    return result;
  }, [nodes, rootNodes]);

  const totalNodes = Object.keys(nodes).length;
  const selectedNode = selectedNodeId ? nodes[selectedNodeId] : null;

  const handleAddChild = (parentId: string) => {
    setNodeFormModal({
      isOpen: true,
      mode: 'add',
      parentId,
      nodeToEdit: null,
    });
  };

  const handleEdit = (node: TreeNode) => {
    setNodeFormModal({
      isOpen: true,
      mode: 'edit',
      parentId: node.parentId,
      nodeToEdit: node,
    });
  };

  const handleDelete = (nodeId: string) => {
    const nodeToDelete = nodes[nodeId];
    if (nodeToDelete) {
      setDeleteModal({
        isOpen: true,
        nodeToDelete,
      });
    }
  };

  const handleAddRoot = () => {
    setNodeFormModal({
      isOpen: true,
      mode: 'add',
      parentId: null,
      nodeToEdit: null,
    });
  };

  const handleExpandAll = () => {
    if (treeRef.current) {
      treeRef.current.openAll();
    }
  };

  const handleCollapseAll = () => {
    if (treeRef.current) {
      treeRef.current.closeAll();
    }
  };

  const closeNodeFormModal = () => {
    setNodeFormModal({
      isOpen: false,
      mode: 'add',
      parentId: null,
      nodeToEdit: null,
    });
  };

  const closeDeleteModal = () => {
    setDeleteModal({
      isOpen: false,
      nodeToDelete: null,
    });
  };

  // React-arborist controlled handlers
  const handleRename = ({ id, name }: { id: string; name: string }) => {
    updateNode(id, { name });
  };

  const handleMove = ({
    dragIds,
    parentId,
    index,
  }: {
    dragIds: string[];
    parentId: string | null;
    index: number;
  }) => {
    moveNode(dragIds, parentId, index);
  };

  const handleResetButtonClick = () => {
    setShowResetConfirm(true);
  };

  const handleResetToCSV = async () => {
    setIsResetting(true);
    try {
      // Clear localStorage first
      if (typeof window !== 'undefined') {
        localStorage.removeItem('tree-storage');
      }

      // Reset store state
      resetToCSV();

      // Invalidate and refetch the query
      await queryClient.invalidateQueries({ queryKey: ['initial-tree-data'] });
      await refetch();
    } finally {
      setIsResetting(false);
    }
  };

  if (isLoading && totalNodes === 0) {
    return (
      <Card className="w-full">
        <CardContent className="flex items-center justify-center p-8">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            <p className="text-gray-600">Loading decision tree data...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="w-full">
        <CardContent className="p-6">
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription className="flex items-center justify-between">
              <span>{error instanceof Error ? error.message : error}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => refetch()}
                className="ml-4"
              >
                <RefreshCw className="h-3 w-3 mr-2" />
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="w-full space-y-4 p-2 sm:p-4">
      {/* Header */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-lg sm:text-xl">
                Decision Tree
              </CardTitle>
              <p className="text-sm text-gray-600 mt-1">
                Interactive task management hierarchy
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Badge
                variant="outline"
                className="text-xs"
              >
                {totalNodes} nodes
              </Badge>
              <Badge
                variant="outline"
                className="text-xs"
              >
                {rootNodes.length} roots
              </Badge>
            </div>
          </div>
        </CardHeader>

        {/* Toolbar */}
        <CardContent className="pt-0">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 flex-wrap">
              <Button
                onClick={handleAddRoot}
                size="sm"
              >
                <Plus className="h-3 w-3 sm:mr-2" />
                <span className="hidden sm:inline">Add Root Node</span>
              </Button>
              <Button
                onClick={handleExpandAll}
                variant="outline"
                size="sm"
              >
                <Expand className="h-3 w-3 sm:mr-2" />
                <span className="hidden sm:inline">Expand All</span>
              </Button>
              <Button
                onClick={handleCollapseAll}
                variant="outline"
                size="sm"
              >
                <Minimize2 className="h-3 w-3 sm:mr-2" />
                <span className="hidden sm:inline">Collapse All</span>
              </Button>
              <Button
                onClick={handleResetButtonClick}
                variant="outline"
                size="sm"
                disabled={isResetting}
                className="text-orange-600 hover:text-orange-700 hover:bg-orange-50 disabled:opacity-50"
              >
                <RotateCcw className="h-3 w-3 sm:mr-2" />
                <span className="hidden sm:inline">Reset to CSV</span>
              </Button>
            </div>

            {loadResult?.errors && loadResult.errors.length > 0 && (
              <Alert className="flex-1 max-w-full sm:max-w-md sm:ml-4">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription className="text-xs">
                  {loadResult.errors.length} warning(s) during data load
                </AlertDescription>
              </Alert>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Tree */}
      <Card>
        <CardContent className="p-4">
          {treeData.length > 0 ? (
            <div className="h-[400px] sm:h-[600px] w-full overflow-hidden rounded-md border">
              <Tree
                ref={treeRef}
                data={treeData}
                childrenAccessor="children"
                idAccessor="id"
                openByDefault={false}
                width="100%"
                height={
                  typeof window !== 'undefined' && window.innerWidth < 640
                    ? 400
                    : TREE_HEIGHT
                }
                indent={TREE_INDENT}
                rowHeight={84}
                overscanCount={TREE_OVERSCAN_COUNT}
                selection={selectedNodeId || undefined}
                onSelect={(nodes) => {
                  const node = nodes?.[0];
                  setSelectedNode(node?.id || null);
                }}
                onToggle={(nodeId) => {
                  toggleExpanded(nodeId);
                }}
                onRename={handleRename}
                onMove={handleMove}
                disableDrop={false}
              >
                {(props) => (
                  <TreeNodeRenderer
                    {...props}
                    onAddChild={handleAddChild}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                  />
                )}
              </Tree>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-12 text-center">
              <div className="text-gray-400 mb-4">
                <Plus className="h-12 w-12 mx-auto mb-2" />
                <p className="text-lg font-medium">No data available</p>
                <p className="text-sm">Add your first node to get started</p>
              </div>
              <Button onClick={handleAddRoot}>
                <Plus className="h-4 w-4 mr-2" />
                Add Root Node
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Selected Node Details */}
      {selectedNode && (
        <NodeDetailsCard
          node={selectedNode}
          parentNode={
            selectedNode.parentId ? nodes[selectedNode.parentId] : null
          }
          onEdit={handleEdit}
          onDelete={handleDelete}
          onAddChild={handleAddChild}
        />
      )}

      {/* Modals */}
      <NodeFormModal
        isOpen={nodeFormModal.isOpen}
        onClose={closeNodeFormModal}
        mode={nodeFormModal.mode}
        parentId={nodeFormModal.parentId}
        nodeToEdit={nodeFormModal.nodeToEdit}
      />

      <DeleteConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={closeDeleteModal}
        nodeToDelete={deleteModal.nodeToDelete}
      />

      <ResetConfirmModal
        isOpen={showResetConfirm}
        onClose={() => setShowResetConfirm(false)}
        onConfirm={handleResetToCSV}
        isResetting={isResetting}
      />
    </div>
  );
}
