'use client';

import { TreeNode } from '@/schemas';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  MoreVertical,
  Edit,
  Trash2,
  Plus,
  Calendar,
  User,
  FileText,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { getStatusColor, getTypeColor } from '@/lib/utils/colors';

interface NodeDetailsCardProps {
  node: TreeNode;
  parentNode?: TreeNode | null;
  onEdit: (node: TreeNode) => void;
  onDelete: (nodeId: string) => void;
  onAddChild: (parentId: string) => void;
}

const formatDate = (dateString: string) => {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return dateString;
  }
};

export function NodeDetailsCard({
  node,
  parentNode,
  onEdit,
  onDelete,
  onAddChild,
}: NodeDetailsCardProps) {
  return (
    <Card className="w-full max-w-full shadow-sm border-2 overflow-hidden">
      <CardHeader className="pb-4 max-w-full overflow-hidden">
        <div className="flex flex-col md:flex-row items-start justify-between gap-4 w-full">
          <div className="flex-1 min-w-0 w-full md:w-0 overflow-hidden">
            <h3 className="text-xl font-semibold text-gray-900 overflow-hidden text-ellipsis whitespace-nowrap max-w-[250px] sm:max-w-[300px] md:max-w-none">
              {node.name}
            </h3>
            <div className="flex items-center gap-2 mt-2">
              <Badge className={`${getTypeColor(node.type)} font-medium`}>
                {node.type}
              </Badge>
              <Badge className={`${getStatusColor(node.status)} font-medium`}>
                {node.status}
              </Badge>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onAddChild(node.id)}
              className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
            >
              <Plus className="h-4 w-4 mr-1" />
              Add Child
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onEdit(node)}>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Node
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => onDelete(node.id)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Node
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Description Section */}
        {node.description && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <FileText className="h-4 w-4" />
              Description
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-sm text-gray-800 leading-relaxed">
                {node.description}
              </p>
            </div>
          </div>
        )}

        {/* Timeline Section */}
        <div className="space-y-4">
          <h3 className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <Calendar className="h-4 w-4" />
            Timeline
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                Start Date
              </label>
              <p className="text-sm text-gray-900 font-medium">
                {formatDate(node.startDate)}
              </p>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                End Date
              </label>
              <p className="text-sm text-gray-900 font-medium">
                {formatDate(node.endDate)}
              </p>
            </div>
          </div>
        </div>

        {/* Parent Information */}
        {parentNode && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <User className="h-4 w-4" />
              Parent Node
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-sm text-blue-800 font-medium">
                {parentNode.name}
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
