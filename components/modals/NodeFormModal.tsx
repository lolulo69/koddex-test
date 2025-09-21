'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { CreateNodeInputSchema, TreeNode, NodeType, NodeStatus, CreateNodeInput } from '@/schemas';
import { useTreeStore } from '@/lib/stores/treeStore';
import { DEFAULT_TASK_DURATION_DAYS } from '@/lib/constants';

interface NodeFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'add' | 'edit';
  parentId?: string | null;
  nodeToEdit?: TreeNode | null;
}

const nodeTypes: NodeType[] = ['Feature', 'User Story', 'Task'];
const nodeStatuses: NodeStatus[] = ['Backlog', 'To Do', 'In Progress', 'In Review', 'Done'];

export function NodeFormModal({
  isOpen,
  onClose,
  mode,
  parentId = null,
  nodeToEdit = null,
}: NodeFormModalProps) {
  const { addNode, updateNode } = useTreeStore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm({
    resolver: zodResolver(CreateNodeInputSchema),
    defaultValues: {
      name: '',
      type: 'Task' as NodeType,
      status: 'To Do' as NodeStatus,
      description: '',
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + DEFAULT_TASK_DURATION_DAYS * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      parentId: null,
    },
  });

  // Reset form with current data when modal opens or nodeToEdit changes
  useEffect(() => {
    if (isOpen) {
      const formData = {
        name: nodeToEdit?.name || '',
        type: nodeToEdit?.type || 'Task' as NodeType,
        status: nodeToEdit?.status || 'To Do' as NodeStatus,
        description: nodeToEdit?.description || '',
        startDate: nodeToEdit?.startDate || new Date().toISOString().split('T')[0],
        endDate: nodeToEdit?.endDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        parentId: mode === 'add' ? parentId : nodeToEdit?.parentId || null,
      };
      form.reset(formData);
    }
  }, [isOpen, nodeToEdit, mode, parentId, form]);

  const onSubmit = async (data: CreateNodeInput) => {
    setIsSubmitting(true);
    try {
      if (mode === 'add') {
        addNode({
          ...data,
          parentId: parentId,
        });
      } else if (mode === 'edit' && nodeToEdit) {
        updateNode(nodeToEdit.id, {
          ...data,
          parentId: data.parentId === '' ? null : data.parentId,
        });
      }

      form.reset();
      onClose();
    } catch (error) {
      console.error('Error saving node:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    form.reset();
    onClose();
  };

  const getTypeColor = (type: NodeType) => {
    switch (type) {
      case 'Feature':
        return 'text-indigo-600';
      case 'User Story':
        return 'text-orange-600';
      case 'Task':
        return 'text-teal-600';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md" onOpenAutoFocus={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {mode === 'add' ? '➕ Add New Node' : '✏️ Edit Node'}
          </DialogTitle>
          <DialogDescription>
            {mode === 'add'
              ? `Create a new node${parentId ? ' as a child' : ' at the root level'}.`
              : 'Update the node information below.'
            }
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter node name"
                      {...field}
                      disabled={isSubmitting}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      disabled={isSubmitting}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {nodeTypes.map((type) => (
                          <SelectItem key={type} value={type}>
                            <span className={getTypeColor(type)}>{type}</span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      disabled={isSubmitting}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {nodeStatuses.map((status) => (
                          <SelectItem key={status} value={status}>
                            {status}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Enter description..."
                      className="resize-none"
                      rows={3}
                      {...field}
                      disabled={isSubmitting}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Start Date</FormLabel>
                    <FormControl>
                      <Input
                        type="date"
                        {...field}
                        disabled={isSubmitting}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="endDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>End Date</FormLabel>
                    <FormControl>
                      <Input
                        type="date"
                        {...field}
                        disabled={isSubmitting}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isSubmitting ? 'Saving...' : mode === 'add' ? 'Add Node' : 'Update Node'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}