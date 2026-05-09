'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Circle, Trash2, Edit2, Calendar } from 'lucide-react';
import { Badge, Avatar } from '@/components/ui/index';
import { Button } from '@/components/ui/Button';
import { cn, getPriorityColor, getStatusColor, formatDate, isOverdue } from '@/lib/utils';
import type { Task } from '@/types';

interface TaskCardProps {
  task: Task;
  onStatusChange?: (taskId: string, status: string) => void;
  onEdit?: (task: Task) => void;
  onDelete?: (taskId: string) => void;
  onTaskClick?: (task: Task) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onStatusChange,
  onEdit,
  onDelete,
  onTaskClick,
}) => {
  const isCompleted = task.status === 'COMPLETED';
  const overdue = isOverdue(task.dueDate, task.status);

  return (
    <motion.div
      className={cn(
        'bg-white rounded-xl border-2 p-4 flex gap-3 items-start group cursor-pointer',
        'transition-all duration-200 hover:shadow-md',
        isCompleted ? 'border-slate-200 bg-slate-50' : 'border-slate-200 hover:border-indigo-300'
      )}
      onClick={() => onTaskClick?.(task)}
      whileHover={{ y: -2 }}
    >
      {/* Checkbox */}
      <button
        className="mt-1 transition-all duration-200"
        onClick={(e) => {
          e.stopPropagation();
          onStatusChange?.(task.id, isCompleted ? 'PENDING' : 'COMPLETED');
        }}
      >
        {isCompleted ? (
          <CheckCircle className="w-6 h-6 text-green-500" />
        ) : (
          <Circle className="w-6 h-6 text-slate-300 group-hover:text-indigo-400" />
        )}
      </button>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <h3
          className={cn(
            'font-medium text-slate-900 truncate',
            isCompleted && 'line-through text-slate-500'
          )}
        >
          {task.title}
        </h3>
        <p className="text-sm text-slate-600 line-clamp-2 mt-1">{task.description}</p>

        {/* Meta info */}
        <div className="flex gap-2 mt-3 flex-wrap items-center">
          {task.priority && (
            <Badge
              label={task.priority}
              variant={task.priority === 'URGENT' ? 'danger' : task.priority === 'HIGH' ? 'warning' : 'info'}
              size="sm"
            />
          )}
          {task.dueDate && (
            <div
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium',
                overdue && !isCompleted
                  ? 'border-red-200 bg-red-50 text-red-700'
                  : 'border-slate-200 bg-slate-50 text-slate-600'
              )}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>{formatDate(task.dueDate)}</span>
            </div>
          )}
          {task.assignedTo && (
            <div className="flex items-center gap-1">
              <Avatar name={task.assignedTo.name} image={task.assignedTo.image} size="xs" />
              <span className="text-xs text-slate-600">{task.assignedTo.name}</span>
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <button
          className="p-2 hover:bg-blue-100 rounded-lg transition-colors duration-200"
          onClick={(e) => {
            e.stopPropagation();
            onEdit?.(task);
          }}
        >
          <Edit2 className="w-4 h-4 text-blue-600" />
        </button>
        <button
          className="p-2 hover:bg-red-100 rounded-lg transition-colors duration-200"
          onClick={(e) => {
            e.stopPropagation();
            onDelete?.(task.id);
          }}
        >
          <Trash2 className="w-4 h-4 text-red-600" />
        </button>
      </div>
    </motion.div>
  );
};

interface TaskListProps {
  tasks: Task[];
  onStatusChange?: (taskId: string, status: string) => void;
  onEdit?: (task: Task) => void;
  onDelete?: (taskId: string) => void;
  onTaskClick?: (task: Task) => void;
  emptyState?: React.ReactNode;
}

export const TaskList: React.FC<TaskListProps> = ({
  tasks,
  onStatusChange,
  onEdit,
  onDelete,
  onTaskClick,
  emptyState,
}) => {
  if (tasks.length === 0) {
    return (
      <div className="flex items-center justify-center py-8">
        {emptyState || (
          <div className="text-center">
            <p className="text-slate-500">No tasks yet</p>
            <p className="text-sm text-slate-400 mt-1">Create a new task to get started</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {tasks.map((task, index) => (
        <motion.div
          key={task.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05 }}
        >
          <TaskCard
            task={task}
            onStatusChange={onStatusChange}
            onEdit={onEdit}
            onDelete={onDelete}
            onTaskClick={onTaskClick}
          />
        </motion.div>
      ))}
    </div>
  );
};

interface TaskPreviewProps {
  task: Task;
  className?: string;
}

export const TaskPreview: React.FC<TaskPreviewProps> = ({ task, className }) => {
  return (
    <motion.div
      className={cn('bg-slate-50 rounded-lg p-3 border border-slate-200', className)}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
    >
      <h4 className="font-medium text-sm text-slate-900">{task.title}</h4>
      {task.description && (
        <p className="text-xs text-slate-600 mt-1 line-clamp-2">{task.description}</p>
      )}
      <div className="flex gap-2 mt-2 items-center">
        <Badge label={task.status} size="sm" variant="info" />
        {task.priority && (
          <Badge label={task.priority} size="sm" variant="warning" />
        )}
        {task.dueDate && (
          <Badge label={formatDate(task.dueDate)} size="sm" variant="info" />
        )}
      </div>
    </motion.div>
  );
};
