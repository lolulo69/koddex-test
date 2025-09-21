'use client';

import { memo } from 'react';
import { NodeRendererProps } from 'react-arborist';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  ChevronRight,
  ChevronDown,
  Plus,
  Edit,
  Trash2,
  MoreHorizontal,
  FolderOpen,
  File,
  User,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { TreeNode, NodeType } from '@/schemas';
import { cn } from '@/lib/utils';
import { getStatusColor, getTypeColor } from '@/lib/utils/colors';

type TreeNodeData = TreeNode;

const getNodeIcon = (type: NodeType, isOpen: boolean) => {
  switch (type) {
    case 'Feature':
      return isOpen ? (
        <FolderOpen className="h-4 w-4" />
      ) : (
        <FolderOpen className="h-4 w-4" />
      );
    case 'User Story':
      return <User className="h-4 w-4" />;
    case 'Task':
      return <File className="h-4 w-4" />;
  }
};

interface TreeNodeRendererProps extends NodeRendererProps<TreeNodeData> {
  onAddChild?: (parentId: string) => void;
  onEdit?: (node: TreeNodeData) => void;
  onDelete?: (nodeId: string) => void;
}

const TreeNodeRendererComponent = ({
  node,
  style,
  dragHandle,
  onAddChild,
  onEdit,
  onDelete,
}: TreeNodeRendererProps) => {
  const isSelected = node.isSelected;
  const isOpen = node.isOpen;
  const hasChildren = node.children && node.children.length > 0;

  // Handle spacer node
  if (node.id === '__spacer__') {
    return <div style={style} className="h-[10px]" />;
  }

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    node.toggle();
  };

  const handleSelect = () => {
    node.select();
  };

  const handleAddChild = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddChild?.(node.id);
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit?.(node.data);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete?.(node.id);
  };

  return (
    <div
      style={style}
      className={cn(
        'cursor-pointer group flex items-center gap-3 p-3 mx-1 my-1 rounded-md hover:bg-gray-50 transition-colors h-[82px] border-2 border-transparent',
        isSelected && 'bg-blue-50 !border-blue-300'
      )}
      onClick={handleSelect}
      ref={dragHandle}
    >
      {/* Expand/Collapse Button */}
      <Button
        variant="ghost"
        size="sm"
        className="h-6 w-6 p-0"
        onClick={handleToggle}
        disabled={!hasChildren}
      >
        {hasChildren ? (
          isOpen ? (
            <ChevronDown className="h-3 w-3" />
          ) : (
            <ChevronRight className="h-3 w-3" />
          )
        ) : (
          <div className="h-3 w-3" />
        )}
      </Button>

      {/* Node Icon */}
      <div className="flex-shrink-0 text-gray-600">
        {getNodeIcon(node.data.type, isOpen)}
      </div>

      {/* Node Content */}
      <div className="flex-1 min-w-0 py-1">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
          <span className="font-medium text-sm text-gray-900 truncate leading-relaxed">
            {node.data.name}
          </span>
          <div className="flex items-center gap-1 sm:gap-2 flex-wrap">
            {/* Show only status on mobile, both on desktop */}
            <Badge
              variant="outline"
              className={cn(
                'text-xs px-1.5 py-0.5 sm:px-2 sm:py-1 hidden sm:inline-flex',
                getTypeColor(node.data.type)
              )}
            >
              {node.data.type}
            </Badge>
            <Badge
              variant="outline"
              className={cn(
                'text-xs px-1.5 py-0.5 sm:px-2 sm:py-1',
                getStatusColor(node.data.status)
              )}
            >
              {node.data.status}
            </Badge>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex-shrink-0 opacity-100 transition-opacity">
        <div className="flex items-center gap-1">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 hover:bg-gray-200 border border-gray-200"
              >
                <MoreHorizontal className="h-4 w-4 text-gray-600" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-40"
            >
              <DropdownMenuItem onClick={handleAddChild}>
                <Plus className="mr-2 h-3 w-3" />
                Add Child
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleEdit}>
                <Edit className="mr-2 h-3 w-3" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={handleDelete}
                className="text-red-600 focus:text-red-600"
              >
                <Trash2 className="mr-2 h-3 w-3" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
};

export const TreeNodeRenderer = memo(TreeNodeRendererComponent);
