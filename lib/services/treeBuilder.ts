import { CSVNode, CSVRelationship, TreeNode } from '@/schemas';

export interface TreeBuildResult {
  nodes: TreeNode[];
  rootNodeIds: string[];
  orphanNodeIds: string[];
  cycles: string[][];
}

const transformCSVNodeToTreeNode = (csvNode: CSVNode): TreeNode => ({
  id: csvNode.node_id,
  name: csvNode.name,
  type: csvNode.type,
  status: csvNode.status,
  description: csvNode.description,
  startDate: csvNode.start_date,
  endDate: csvNode.end_date,
  parentId: null,
  children: []
});

const detectCycles = (
  nodeMap: Map<string, TreeNode>,
  relationships: CSVRelationship[]
): string[][] => {
  const cycles: string[][] = [];
  const visited = new Set<string>();
  const recursionStack = new Set<string>();

  const adjacencyList = new Map<string, string[]>();
  relationships.forEach(rel => {
    if (!adjacencyList.has(rel.parent_id)) {
      adjacencyList.set(rel.parent_id, []);
    }
    adjacencyList.get(rel.parent_id)!.push(rel.child_id);
  });

  const dfs = (nodeId: string, path: string[]): boolean => {
    if (recursionStack.has(nodeId)) {
      const cycleStart = path.indexOf(nodeId);
      if (cycleStart !== -1) {
        cycles.push(path.slice(cycleStart));
      }
      return true;
    }

    if (visited.has(nodeId)) {
      return false;
    }

    visited.add(nodeId);
    recursionStack.add(nodeId);
    const newPath = [...path, nodeId];

    const children = adjacencyList.get(nodeId) || [];
    for (const childId of children) {
      if (nodeMap.has(childId)) {
        dfs(childId, newPath);
      }
    }

    recursionStack.delete(nodeId);
    return false;
  };

  for (const nodeId of nodeMap.keys()) {
    if (!visited.has(nodeId)) {
      dfs(nodeId, []);
    }
  }

  return cycles;
};

export const buildTreeFromCSVData = (
  csvNodes: CSVNode[],
  csvRelationships: CSVRelationship[]
): TreeBuildResult => {
  const nodeMap = new Map<string, TreeNode>();
  const parentChildMap = new Map<string, Set<string>>();
  const childParentMap = new Map<string, string>();

  csvNodes.forEach(csvNode => {
    const treeNode = transformCSVNodeToTreeNode(csvNode);
    nodeMap.set(treeNode.id, treeNode);
  });

  csvRelationships.forEach(rel => {
    if (nodeMap.has(rel.parent_id) && nodeMap.has(rel.child_id)) {
      if (!parentChildMap.has(rel.parent_id)) {
        parentChildMap.set(rel.parent_id, new Set());
      }
      parentChildMap.get(rel.parent_id)!.add(rel.child_id);
      childParentMap.set(rel.child_id, rel.parent_id);
    }
  });

  const cycles = detectCycles(nodeMap, csvRelationships);

  if (cycles.length > 0) {
    console.warn('Detected cycles in tree structure:', cycles);
    cycles.forEach(cycle => {
      if (cycle.length > 1) {
        const lastNodeId = cycle[cycle.length - 1];
        const firstNodeId = cycle[0];
        childParentMap.delete(firstNodeId);
        const parentSet = parentChildMap.get(lastNodeId);
        if (parentSet) {
          parentSet.delete(firstNodeId);
        }
      }
    });
  }

  const rootNodeIds: string[] = [];
  const orphanNodeIds: string[] = [];

  nodeMap.forEach((node, nodeId) => {
    const parentId = childParentMap.get(nodeId);

    if (parentId) {
      if (nodeMap.has(parentId)) {
        node.parentId = parentId;
      } else {
        orphanNodeIds.push(nodeId);
      }
    } else {
      rootNodeIds.push(nodeId);
    }
  });

  parentChildMap.forEach((children, parentId) => {
    const parentNode = nodeMap.get(parentId);
    if (parentNode) {
      parentNode.children = Array.from(children)
        .filter(childId => nodeMap.has(childId))
        .map(childId => nodeMap.get(childId)!)
        .sort((a, b) => a.name.localeCompare(b.name));
    }
  });

  const nodes = Array.from(nodeMap.values());

  return {
    nodes,
    rootNodeIds: rootNodeIds.sort(),
    orphanNodeIds: orphanNodeIds.sort(),
    cycles
  };
};

export const flattenTreeNodes = (nodes: TreeNode[]): TreeNode[] => {
  const flatNodes: TreeNode[] = [];

  const traverse = (node: TreeNode) => {
    flatNodes.push({
      ...node,
      children: []
    });

    if (node.children) {
      node.children.forEach(traverse);
    }
  };

  nodes.forEach(traverse);
  return flatNodes;
};

export const findNodePath = (
  nodes: TreeNode[],
  targetId: string
): TreeNode[] | null => {
  const nodeMap = new Map(nodes.map(node => [node.id, node]));

  const buildPath = (nodeId: string): TreeNode[] | null => {
    const node = nodeMap.get(nodeId);
    if (!node) return null;

    if (!node.parentId) {
      return [node];
    }

    const parentPath = buildPath(node.parentId);
    if (!parentPath) return null;

    return [...parentPath, node];
  };

  return buildPath(targetId);
};

export const getNodeDepth = (node: TreeNode, nodes: TreeNode[]): number => {
  const path = findNodePath(nodes, node.id);
  return path ? path.length - 1 : 0;
};

export const getNodeChildren = (
  nodeId: string,
  nodes: TreeNode[],
  recursive = false
): TreeNode[] => {
  const nodeMap = new Map(nodes.map(node => [node.id, node]));
  const targetNode = nodeMap.get(nodeId);

  if (!targetNode?.children) return [];

  if (!recursive) {
    return targetNode.children;
  }

  const allChildren: TreeNode[] = [];
  const traverse = (children: TreeNode[]) => {
    children.forEach(child => {
      allChildren.push(child);
      if (child.children) {
        traverse(child.children);
      }
    });
  };

  traverse(targetNode.children);
  return allChildren;
};