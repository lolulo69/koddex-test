import { useCallback } from 'react';
import { useTreeStore } from '@/lib/stores/treeStore';
import { CreateNodeInput, UpdateNodeInput } from '@/schemas';

export const useTreeOperations = () => {
  const {
    addNode,
    updateNode,
    deleteNode,
    moveNode,
    toggleExpanded,
    expandAll,
    collapseAll,
    setSelectedNode,
  } = useTreeStore();

  const createNode = useCallback((input: CreateNodeInput) => {
    try {
      addNode(input);
      return { success: true };
    } catch (error) {
      console.error('Error creating node:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }, [addNode]);

  const modifyNode = useCallback((id: string, updates: UpdateNodeInput) => {
    try {
      updateNode(id, updates);
      return { success: true };
    } catch (error) {
      console.error('Error updating node:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }, [updateNode]);

  const removeNode = useCallback((id: string) => {
    try {
      deleteNode(id);
      return { success: true };
    } catch (error) {
      console.error('Error deleting node:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }, [deleteNode]);

  const relocateNode = useCallback((nodeId: string, newParentId: string | null, index: number = 0) => {
    try {
      // moveNode expects an array of node IDs, parent ID, and index
      moveNode([nodeId], newParentId, index);
      return { success: true };
    } catch (error) {
      console.error('Error moving node:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }, [moveNode]);

  const toggleNodeExpansion = useCallback((nodeId: string) => {
    toggleExpanded(nodeId);
  }, [toggleExpanded]);

  const expandAllNodes = useCallback(() => {
    expandAll();
  }, [expandAll]);

  const collapseAllNodes = useCallback(() => {
    collapseAll();
  }, [collapseAll]);

  const selectNode = useCallback((nodeId: string | null) => {
    setSelectedNode(nodeId);
  }, [setSelectedNode]);

  return {
    createNode,
    modifyNode,
    removeNode,
    relocateNode,
    toggleNodeExpansion,
    expandAllNodes,
    collapseAllNodes,
    selectNode,
  };
};