'use client';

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
import { RotateCcw, AlertTriangle, Loader2 } from 'lucide-react';

interface ResetConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  isResetting: boolean;
}

export function ResetConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  isResetting,
}: ResetConfirmModalProps) {
  const handleConfirm = async () => {
    onClose();
    await onConfirm();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md" onOpenAutoFocus={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-orange-600">
            <RotateCcw className="h-5 w-5" />
            Reset to CSV Data
          </DialogTitle>
          <DialogDescription>
            This action will permanently delete all your changes and restore the original CSV data.
          </DialogDescription>
        </DialogHeader>

        <Alert variant="destructive" className="my-4">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>Warning:</strong> All added, edited, and deleted nodes will be lost. This action cannot be undone.
          </AlertDescription>
        </Alert>

        <div className="text-sm text-gray-600 space-y-2">
          <p><strong>This will:</strong></p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li>Remove all your custom changes</li>
            <li>Restore original node structure</li>
            <li>Reset all node properties to CSV values</li>
            <li>Clear saved state from browser storage</li>
          </ul>
        </div>

        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isResetting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleConfirm}
            disabled={isResetting}
            className="bg-orange-600 hover:bg-orange-700"
          >
            {isResetting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isResetting ? 'Resetting...' : 'Reset to CSV'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}