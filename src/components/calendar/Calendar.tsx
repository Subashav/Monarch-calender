'use client';

import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/index';
import { cn, getPriorityColor, getStatusColor, formatDate, isOverdue } from '@/lib/utils';
import type { Task } from '@/types';

interface CalendarProps {
  tasks: Task[];
  currentDate?: Date;
  onMonthChange?: (date: Date) => void;
  onDateClick?: (date: Date) => void;
  onTaskClick?: (task: Task) => void;
  onAddTaskClick?: (date: Date) => void;
}

export const Calendar: React.FC<CalendarProps> = ({
  tasks = [],
  currentDate = new Date(),
  onMonthChange,
  onDateClick,
  onTaskClick,
  onAddTaskClick,
}) => {
  const [displayDate, setDisplayDate] = useState(new Date(currentDate));

  const monthName = displayDate.toLocaleString('en-US', { month: 'long', year: 'numeric' });

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const daysInMonth = getDaysInMonth(displayDate);
  const firstDay = getFirstDayOfMonth(displayDate);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const emptyDays = Array.from({ length: firstDay }, (_, i) => i);

  const getTasksForDate = (day: number) => {
    const dateStr = `${displayDate.getFullYear()}-${String(displayDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return tasks.filter((task) => {
      if (!task.dueDate) return false;
      const taskDateStr = new Date(task.dueDate).toISOString().split('T')[0];
      return taskDateStr === dateStr;
    });
  };

  const handlePrevMonth = () => {
    const newDate = new Date(displayDate.getFullYear(), displayDate.getMonth() - 1);
    setDisplayDate(newDate);
    onMonthChange?.(newDate);
  };

  const handleNextMonth = () => {
    const newDate = new Date(displayDate.getFullYear(), displayDate.getMonth() + 1);
    setDisplayDate(newDate);
    onMonthChange?.(newDate);
  };

  const isToday = (day: number) => {
    const today = new Date();
    return (
      day === today.getDate() &&
      displayDate.getMonth() === today.getMonth() &&
      displayDate.getFullYear() === today.getFullYear()
    );
  };

  const isWeekend = (dayIndex: number) => {
    const dayOfWeek = (firstDay + dayIndex) % 7;
    return dayOfWeek === 0 || dayOfWeek === 6;
  };

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 h-full flex flex-col">
      {/* Header */}
      <motion.div className="flex items-center justify-between mb-6" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">{monthName}</h2>
          <p className="text-sm text-slate-600 mt-1">
            {tasks.length} task{tasks.length !== 1 ? 's' : ''} this month
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={handlePrevMonth}>
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="sm" onClick={handleNextMonth}>
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>
      </motion.div>

      {/* Week days header */}
      <div className="grid grid-cols-7 gap-2 mb-2">
        {weekDays.map((day) => (
          <div key={day} className="text-center py-2 text-sm font-semibold text-slate-600">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-2 flex-1">
        {/* Empty cells for days before month starts */}
        {emptyDays.map((_, index) => (
          <div key={`empty-${index}`} className="aspect-square" />
        ))}

        {/* Calendar days */}
        {days.map((day, index) => {
          const dayTasks = getTasksForDate(day);
          const today = isToday(day);
          const weekend = isWeekend(index);

          return (
            <motion.div
              key={day}
              className={cn(
                'aspect-square rounded-xl border-2 p-2 flex flex-col transition-all duration-200 group',
                today ? 'border-indigo-500 bg-gradient-to-br from-indigo-50 to-blue-50 shadow-md' : weekend ? 'bg-slate-50 border-slate-200' : 'bg-white border-slate-200 hover:border-indigo-300'
              )}
              onClick={() => onDateClick?.(new Date(displayDate.getFullYear(), displayDate.getMonth(), day))}
              whileHover={{ scale: 1.02 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            >
              {/* Day number */}
              <div className={cn('text-sm font-semibold mb-1', today ? 'text-indigo-600' : 'text-slate-900')}>
                {day}
              </div>

              {/* Tasks */}
              <div className="flex-1 overflow-hidden space-y-1">
                {dayTasks.slice(0, 2).map((task) => (
                  <motion.div
                    key={task.id}
                    className={cn(
                      'text-xs px-2 py-1 rounded border cursor-pointer truncate',
                      'hover:shadow-md transition-all duration-200',
                      getStatusColor(task.status)
                    )}
                    onClick={(e) => {
                      e.stopPropagation();
                      onTaskClick?.(task);
                    }}
                    whileHover={{ scale: 1.05 }}
                  >
                    {task.title}
                  </motion.div>
                ))}

                {dayTasks.length > 2 && (
                  <div className="text-xs text-slate-500 px-2 py-1">
                    +{dayTasks.length - 2} more
                  </div>
                )}
              </div>

              {/* Add task button */}
              <motion.button
                className={cn(
                  'mt-1 w-full py-1 rounded opacity-0 group-hover:opacity-100 transition-all duration-200',
                  'bg-indigo-100 text-indigo-600 hover:bg-indigo-200 text-xs font-medium flex items-center justify-center gap-1'
                )}
                onClick={(e) => {
                  e.stopPropagation();
                  onAddTaskClick?.(new Date(displayDate.getFullYear(), displayDate.getMonth(), day));
                }}
              >
                <Plus className="w-3 h-3" />
                Add
              </motion.button>
            </motion.div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-6 pt-4 border-t border-slate-200 flex gap-4 text-xs text-slate-600 flex-wrap">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-green-100 border border-green-200" />
          <span>Completed</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-blue-100 border border-blue-200" />
          <span>In Progress</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-orange-100 border border-orange-200" />
          <span>Pending</span>
        </div>
      </div>
    </div>
  );
};
