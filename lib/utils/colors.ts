import { NodeType, NodeStatus } from '@/schemas';

export const getStatusColor = (status: NodeStatus): string => {
  switch (status) {
    case 'Done':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'In Progress':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'In Review':
      return 'bg-purple-100 text-purple-800 border-purple-200';
    case 'To Do':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'Backlog':
      return 'bg-gray-100 text-gray-800 border-gray-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

export const getTypeColor = (type: NodeType): string => {
  switch (type) {
    case 'Feature':
      return 'bg-indigo-100 text-indigo-800 border-indigo-200';
    case 'User Story':
      return 'bg-orange-100 text-orange-800 border-orange-200';
    case 'Task':
      return 'bg-teal-100 text-teal-800 border-teal-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

export const getStatusProgressPercentage = (status: NodeStatus): number => {
  switch (status) {
    case 'Done':
      return 100;
    case 'In Review':
      return 80;
    case 'In Progress':
      return 60;
    case 'To Do':
      return 20;
    case 'Backlog':
      return 5;
    default:
      return 0;
  }
};

export const getStatusProgressColor = (status: NodeStatus): string => {
  switch (status) {
    case 'Done':
      return 'bg-green-500';
    case 'In Review':
      return 'bg-purple-500';
    case 'In Progress':
      return 'bg-blue-500';
    case 'To Do':
      return 'bg-yellow-500';
    case 'Backlog':
      return 'bg-gray-400';
    default:
      return 'bg-gray-400';
  }
};