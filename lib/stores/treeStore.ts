import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { enableMapSet } from 'immer';
import { TreeNode, CreateNodeInput, UpdateNodeInput } from '@/types';
import { sanitizeNodeInput } from '@/lib/utils/sanitize';

// Enable Immer MapSet plugin for Set support
enableMapSet();

interface TreeState {
  nodes: Record<string, TreeNode>;
  rootNodes: string[];
  expandedNodes: Set<string>;
  selectedNodeId: string | null;
  isLoading: boolean;
  operationLoading: boolean; // Loading state for CRUD operations
  error: string | null;
  lastModified: number;
  hasHydrated: boolean;

  setNodes: (nodes: TreeNode[]) => void;
  addNode: (node: CreateNodeInput) => void;
  updateNode: (id: string, updates: UpdateNodeInput) => void;
  deleteNode: (id: string) => void;
  moveNode: (draggedIds: string[], targetParentId: string | null, index: number) => void;

  toggleExpanded: (nodeId: string) => void;
  expandAll: () => void;
  collapseAll: () => void;
  setSelectedNode: (nodeId: string | null) => void;

  setLoading: (loading: boolean) => void;
  setOperationLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearData: () => void;
  resetToCSV: () => void;
}

const generateId = () => {
  // Use crypto.randomUUID for secure, unique IDs
  if (typeof window !== 'undefined' && window.crypto) {
    return `node_${crypto.randomUUID()}`;
  }
  // Fallback for environments without crypto (should rarely happen)
  return `node_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
};

export const useTreeStore = create<TreeState>()(
  devtools(
    persist(
      immer((set) => ({
        nodes: {},
        rootNodes: [],
        expandedNodes: new Set(),
        selectedNodeId: null,
        isLoading: false,
        operationLoading: false,
        error: null,
        lastModified: Date.now(),
        hasHydrated: false,

        setNodes: (nodes) => set((state) => {
          const nodeMap: Record<string, TreeNode> = {};
          const rootNodeIds: string[] = [];

          nodes.forEach(node => {
            nodeMap[node.id] = { ...node, children: [] };
          });

          nodes.forEach(node => {
            if (node.parentId && nodeMap[node.parentId]) {
              const parent = nodeMap[node.parentId];
              if (!parent.children) parent.children = [];
              parent.children.push(nodeMap[node.id]);
            } else if (!node.parentId) {
              rootNodeIds.push(node.id);
            }
          });

          state.nodes = nodeMap;
          state.rootNodes = rootNodeIds;
          state.lastModified = Date.now();
        }),

        addNode: (input) => set((state) => {
          const id = generateId();
          const sanitizedInput = sanitizeNodeInput(input);
          const newNode: TreeNode = {
            ...sanitizedInput,
            id,
            children: []
          };

          // Add node to the main nodes record
          state.nodes[id] = newNode;

          // Add to root nodes if no parent, or expand parent if has parent
          if (input.parentId && state.nodes[input.parentId]) {
            state.expandedNodes.add(input.parentId);
          } else if (!input.parentId) {
            state.rootNodes.push(id);
          }

          // Rebuild tree structure to ensure consistency
          const allNodes = Object.values(state.nodes);
          const nodeMap: Record<string, TreeNode> = {};
          const rootNodeIds: string[] = [];

          // First pass: create clean node map
          allNodes.forEach(node => {
            nodeMap[node.id] = { ...node, children: [] };
          });

          // Second pass: rebuild parent-child relationships
          allNodes.forEach(node => {
            if (node.parentId && nodeMap[node.parentId]) {
              const parent = nodeMap[node.parentId];
              if (!parent.children) parent.children = [];
              if (!parent.children.find(child => child.id === node.id)) {
                parent.children.push(nodeMap[node.id]);
              }
            } else if (!node.parentId) {
              if (!rootNodeIds.includes(node.id)) {
                rootNodeIds.push(node.id);
              }
            }
          });

          state.nodes = nodeMap;
          state.rootNodes = rootNodeIds;
          state.lastModified = Date.now();
        }),

        updateNode: (id, updates) => set((state) => {
          if (!state.nodes[id]) return;

          // Sanitize updates before applying
          const sanitizedUpdates = sanitizeNodeInput(updates);

          // Update the node properties
          Object.assign(state.nodes[id], sanitizedUpdates);

          // Update references in parent's children array to maintain consistency
          const updatedNode = state.nodes[id];
          if (updatedNode.parentId && state.nodes[updatedNode.parentId]) {
            const parent = state.nodes[updatedNode.parentId];
            if (parent.children) {
              const childIndex = parent.children.findIndex(child => child.id === id);
              if (childIndex !== -1) {
                parent.children[childIndex] = updatedNode;
              }
            }
          }

          state.lastModified = Date.now();
        }),

        deleteNode: (id) => set((state) => {
          const node = state.nodes[id];
          if (!node) return;

          // Collect all node IDs to delete (including children recursively)
          const nodesToDelete = new Set<string>();
          const collectNodesToDelete = (nodeId: string) => {
            const nodeToDelete = state.nodes[nodeId];
            if (nodeToDelete) {
              nodesToDelete.add(nodeId);
              if (nodeToDelete.children) {
                nodeToDelete.children.forEach(child => collectNodesToDelete(child.id));
              }
            }
          };

          collectNodesToDelete(id);

          // Remove all collected nodes from state.nodes
          nodesToDelete.forEach(nodeId => {
            delete state.nodes[nodeId];
            state.expandedNodes.delete(nodeId);
            if (state.selectedNodeId === nodeId) {
              state.selectedNodeId = null;
            }
          });

          // Rebuild tree structure to ensure consistency
          const allNodes = Object.values(state.nodes);
          const nodeMap: Record<string, TreeNode> = {};
          const rootNodeIds: string[] = [];

          // First pass: create clean node map
          allNodes.forEach(node => {
            nodeMap[node.id] = { ...node, children: [] };
          });

          // Second pass: rebuild parent-child relationships
          allNodes.forEach(node => {
            if (node.parentId && nodeMap[node.parentId]) {
              const parent = nodeMap[node.parentId];
              if (!parent.children) parent.children = [];
              if (!parent.children.find(child => child.id === node.id)) {
                parent.children.push(nodeMap[node.id]);
              }
            } else if (!node.parentId) {
              if (!rootNodeIds.includes(node.id)) {
                rootNodeIds.push(node.id);
              }
            }
          });

          state.nodes = nodeMap;
          state.rootNodes = rootNodeIds;
          state.lastModified = Date.now();
        }),

        moveNode: (draggedIds, targetParentId, index) => set((state) => {
          // Helper function to check if target is a descendant of source
          const isDescendant = (sourceId: string, targetId: string): boolean => {
            const source = state.nodes[sourceId];
            if (!source || !source.children) return false;

            for (const child of source.children) {
              if (child.id === targetId || isDescendant(child.id, targetId)) {
                return true;
              }
            }
            return false;
          };

          // Validate the move operation
          for (const draggedId of draggedIds) {
            const draggedNode = state.nodes[draggedId];
            if (!draggedNode) {
              return;
            }

            // Prevent moving a node into itself or its descendants
            if (targetParentId && (draggedId === targetParentId || isDescendant(draggedId, targetParentId))) {
              return;
            }

            // Prevent moving to the same position
            if (draggedNode.parentId === targetParentId) {
              const targetParent = targetParentId ? state.nodes[targetParentId] : null;
              const currentSiblings = targetParent ? targetParent.children || [] :
                state.rootNodes.map(id => state.nodes[id]).filter(Boolean);

              const currentIndex = currentSiblings.findIndex(child => child.id === draggedId);
              if (currentIndex === index || currentIndex === index - 1) {
                return;
              }
            }
          }

          // Perform the move operation for each dragged node
          for (const draggedId of draggedIds) {
            const draggedNode = state.nodes[draggedId];

            // Remove from current parent's children array
            if (draggedNode.parentId && state.nodes[draggedNode.parentId]) {
              const oldParent = state.nodes[draggedNode.parentId];
              if (oldParent.children) {
                oldParent.children = oldParent.children.filter(child => child.id !== draggedId);
              }
            } else {
              // Remove from root nodes
              state.rootNodes = state.rootNodes.filter(id => id !== draggedId);
            }

            // Update node's parent reference
            draggedNode.parentId = targetParentId;

            // Add to new parent
            if (targetParentId && state.nodes[targetParentId]) {
              const newParent = state.nodes[targetParentId];
              if (!newParent.children) {
                newParent.children = [];
              }

              // Insert at specified index, ensuring no duplicates
              const insertIndex = Math.min(index, newParent.children.length);
              newParent.children.splice(insertIndex, 0, draggedNode);

              // Expand the target parent to show the moved node
              state.expandedNodes.add(targetParentId);
            } else {
              // Add to root nodes at specified index
              const insertIndex = Math.min(index, state.rootNodes.length);
              state.rootNodes.splice(insertIndex, 0, draggedId);
            }
          }

          // Rebuild tree structure to ensure consistency
          const allNodes = Object.values(state.nodes);
          const nodeMap: Record<string, TreeNode> = {};
          const rootNodeIds: string[] = [];

          // First pass: create clean node map
          allNodes.forEach(node => {
            nodeMap[node.id] = { ...node, children: [] };
          });

          // Second pass: rebuild parent-child relationships
          allNodes.forEach(node => {
            if (node.parentId && nodeMap[node.parentId]) {
              const parent = nodeMap[node.parentId];
              if (!parent.children) parent.children = [];
              if (!parent.children.find(child => child.id === node.id)) {
                parent.children.push(nodeMap[node.id]);
              }
            } else if (!node.parentId) {
              if (!rootNodeIds.includes(node.id)) {
                rootNodeIds.push(node.id);
              }
            }
          });

          state.nodes = nodeMap;
          state.rootNodes = rootNodeIds;
          state.lastModified = Date.now();
        }),


        toggleExpanded: (nodeId) => set((state) => {
          if (state.expandedNodes.has(nodeId)) {
            state.expandedNodes.delete(nodeId);
          } else {
            state.expandedNodes.add(nodeId);
          }
        }),

        expandAll: () => set((state) => {
          state.expandedNodes = new Set(Object.keys(state.nodes));
        }),

        collapseAll: () => set((state) => {
          state.expandedNodes = new Set();
        }),

        setSelectedNode: (nodeId) => set((state) => {
          state.selectedNodeId = nodeId;
        }),

        setLoading: (loading) => set((state) => {
          state.isLoading = loading;
        }),

        setOperationLoading: (loading) => set((state) => {
          state.operationLoading = loading;
        }),

        setError: (error) => set((state) => {
          state.error = error;
        }),

        clearData: () => set((state) => {
          state.nodes = {};
          state.rootNodes = [];
          state.expandedNodes = new Set();
          state.selectedNodeId = null;
          state.error = null;
          state.lastModified = Date.now();
        }),

        resetToCSV: () => set((state) => {
          // Clear all data but keep hydrated state
          state.nodes = {};
          state.rootNodes = [];
          state.expandedNodes = new Set();
          state.selectedNodeId = null;
          state.error = null;
          state.lastModified = Date.now();
          // Keep hasHydrated = true so query can run
        }),
      })),
      {
        name: 'tree-storage',
        partialize: (state) => ({
          nodes: state.nodes,
          rootNodes: state.rootNodes,
          expandedNodes: Array.from(state.expandedNodes),
          lastModified: state.lastModified
        }),
        onRehydrateStorage: () => (state) => {
          if (state && Array.isArray(state.expandedNodes)) {
            state.expandedNodes = new Set(state.expandedNodes);
          }
          if (state) {
            state.hasHydrated = true;
          }
        }
      }
    ),
    {
      name: 'tree-store',
    }
  )
);