'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, Trash2, Loader2 } from 'lucide-react';
import { TreeNode } from '@/schemas';
import { useTreeStore } from '@/lib/stores/treeStore';
import { getStatusColor, getTypeColor } from '@/lib/utils/colors';

interface DeleteConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  nodeToDelete: TreeNode | null;
}

export function DeleteConfirmModal({
  isOpen,
  onClose,
  nodeToDelete,
}: DeleteConfirmModalProps) {
  const { deleteNode } = useTreeStore();
  const [isDeleting, setIsDeleting] = useState(false);

  if (!nodeToDelete) return null;

  // Calculate how many children will be deleted
  const getChildrenCount = (node: TreeNode): number => {
    if (!node.children || node.children.length === 0) return 0;

    let count = node.children.length;
    node.children.forEach((child: TreeNode) => {
      count += getChildrenCount(child);
    });
    return count;
  };

  const childrenCount = getChildrenCount(nodeToDelete);
  const hasChildren = childrenCount > 0;

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      deleteNode(nodeToDelete.id);
      onClose();
    } catch (error) {
      console.error('Error deleting node:', error);
    } finally {
      setIsDeleting(false);
    }
  };


  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-red-600">
            <Trash2 className="h-5 w-5" />
            Delete Node
          </DialogTitle>
          <DialogDescription>
            This action cannot be undone. The node and all its data will be permanently deleted.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Node Info */}
          <div className="rounded-lg border p-4 space-y-3">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <h4 className="font-medium text-gray-900">{nodeToDelete.name}</h4>
                <p className="text-sm text-gray-600 line-clamp-2">
                  {nodeToDelete.description || 'No description'}
                </p>
              </div>
            </div>

            <div className="flex gap-2">
              <Badge variant="outline" className={getTypeColor(nodeToDelete.type)}>
                {nodeToDelete.type}
              </Badge>
              <Badge variant="outline" className={getStatusColor(nodeToDelete.status)}>
                {nodeToDelete.status}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
              <div>
                <span className="font-medium">Start:</span>{' '}
                {new Date(nodeToDelete.startDate).toLocaleDateString()}
              </div>
              <div>
                <span className="font-medium">End:</span>{' '}
                {new Date(nodeToDelete.endDate).toLocaleDateString()}
              </div>
            </div>
          </div>

          {/* Warning for children */}
          {hasChildren && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <strong>Warning:</strong> This will also delete {childrenCount} child node{childrenCount !== 1 ? 's' : ''} permanently.
              </AlertDescription>
            </Alert>
          )}

          {/* Confirmation */}
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-sm text-gray-700">
              Are you sure you want to delete{' '}
              <span className="font-medium">&ldquo;{nodeToDelete.name}&rdquo;</span>
              {hasChildren && ` and its ${childrenCount} child node${childrenCount !== 1 ? 's' : ''}`}?
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={isDeleting}
            className="gap-2"
          >
            {isDeleting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" />
            )}
            {isDeleting ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}