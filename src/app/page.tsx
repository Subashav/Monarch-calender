'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Zap, TrendingUp, Users, CheckSquare, CheckCircle2, AlertCircle, Calendar as CalendarIcon } from 'lucide-react';
import { Layout } from '@/components/layout/Sidebar';
import { Calendar } from '@/components/calendar/Calendar';
import { TaskList } from '@/components/tasks/TaskCard';
import { Modal, Alert } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input, TextArea, Select } from '@/components/ui/Form';
import { Card, CardHeader, CardBody } from '@/components/ui/index';
import type { Task } from '@/types';

// Mock data - will be replaced with API calls
const mockTasks: Task[] = [];

const mockNavItems = [
  { label: 'Dashboard', href: '/', icon: <Zap className="w-5 h-5" /> },
  { label: 'Calendar', href: '/calendar', icon: <CalendarIcon className="w-5 h-5" /> },
  { label: 'Tasks', href: '/tasks', icon: <CheckSquare className="w-5 h-5" /> },
  { label: 'Team', href: '/team', icon: <Users className="w-5 h-5" /> },
];

const mockUser = {
  name: 'Alex Johnson',
  email: 'alex@calendrhub.com',
  image: null,
};

export default function Dashboard() {
  const [tasks, setTasks] = useState<Task[]>(mockTasks);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'MEDIUM',
    status: 'PENDING',
  });

  // Fetch tasks from API
  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/tasks');
      if (!response.ok) throw new Error('Failed to fetch tasks');
      const data = await response.json();
      setTasks(data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      // Keep mock data as fallback
    } finally {
      setIsLoading(false);
    }
  };

  // Calculate stats
  const stats = useMemo(() => {
    return {
      total: tasks.length,
      completed: tasks.filter((t) => t.status === 'COMPLETED').length,
      inProgress: tasks.filter((t) => t.status === 'IN_PROGRESS').length,
      overdue: tasks.filter((t) => new Date(t.dueDate || new Date()) < new Date() && t.status !== 'COMPLETED').length,
    };
  }, [tasks]);

  const completionRate = Math.round((stats.completed / stats.total) * 100) || 0;

  const upcomingTasks = useMemo(() => {
    return tasks
      .filter((t) => t.status !== 'COMPLETED')
      .sort((a, b) => {
        const dateA = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
        const dateB = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
        return dateA - dateB;
      })
      .slice(0, 5);
  }, [tasks]);

  const handleAddTask = (date: Date) => {
    setFormData({
      title: '',
      description: '',
      priority: 'MEDIUM',
      status: 'PENDING',
    });
    setSelectedTask(null);
    setIsModalOpen(true);
  };

  const handleTaskClick = (task: Task) => {
    setSelectedTask(task);
    setFormData({
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      status: task.status,
    });
    setIsModalOpen(true);
  };

  const handleSaveTask = async () => {
    try {
      if (selectedTask) {
        // Update existing task
        const response = await fetch(`/api/tasks/${selectedTask.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: formData.title,
            description: formData.description,
            priority: formData.priority,
            status: formData.status,
          }),
        });

        if (!response.ok) throw new Error('Failed to update task');
        const updatedTask = await response.json();
        setTasks(tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t)));
      } else {
        // Create new task
        const response = await fetch('/api/tasks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: formData.title,
            description: formData.description,
            priority: formData.priority,
            status: formData.status,
          }),
        });

        if (!response.ok) throw new Error('Failed to create task');
        const newTask = await response.json();
        setTasks([...tasks, newTask]);
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error('Error saving task:', error);
    }
  };

  const handleStatusChange = async (taskId: string, status: string) => {
    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) throw new Error('Failed to update task status');
      const updatedTask = await response.json();
      setTasks(tasks.map((t) => (t.id === taskId ? updatedTask : t)));
    } catch (error) {
      console.error('Error updating task status:', error);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete task');
      setTasks(tasks.filter((t) => t.id !== taskId));
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  return (
    <Layout
      navItems={mockNavItems}
      user={mockUser}
      navbarTitle="Dashboard"
      navbarActions={
        <Button size="sm" className="gap-2 hidden sm:flex" onClick={() => handleAddTask(new Date())}>
          <Plus className="w-4 h-4" />
          New Task
        </Button>
      }
    >
      <div className="p-4 lg:p-8 max-w-7xl mx-auto">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0 }}>
            <Card className="h-full">
              <CardBody>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-600 font-medium">Total Tasks</p>
                    <p className="text-3xl font-bold text-slate-900 mt-2">{stats.total}</p>
                  </div>
                  <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center">
                    <CheckSquare className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </CardBody>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className="h-full">
              <CardBody>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-600 font-medium">Completed</p>
                    <p className="text-3xl font-bold text-green-600 mt-2">{stats.completed}</p>
                    <p className="text-xs text-slate-500 mt-1">{completionRate}% completion</p>
                  </div>
                  <div className="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6 text-green-600" />
                  </div>
                </div>
              </CardBody>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card className="h-full">
              <CardBody>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-600 font-medium">In Progress</p>
                    <p className="text-3xl font-bold text-blue-600 mt-2">{stats.inProgress}</p>
                  </div>
                  <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center">
                    <Zap className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </CardBody>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card className="h-full">
              <CardBody>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-600 font-medium">Overdue</p>
                    <p className="text-3xl font-bold text-red-600 mt-2">{stats.overdue}</p>
                  </div>
                  <div className="w-12 h-12 rounded-lg bg-red-100 flex items-center justify-center">
                    <AlertCircle className="w-6 h-6 text-red-600" />
                  </div>
                </div>
              </CardBody>
            </Card>
          </motion.div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calendar */}
          <motion.div className="lg:col-span-2" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}>
            <Calendar tasks={tasks} onAddTaskClick={handleAddTask} onTaskClick={handleTaskClick} />
          </motion.div>

          {/* Upcoming Tasks */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
            <Card>
              <CardHeader>
                <h3 className="text-lg font-semibold text-slate-900">Upcoming Tasks</h3>
              </CardHeader>
              <CardBody>
                <TaskList
                  tasks={upcomingTasks}
                  onStatusChange={handleStatusChange}
                  onEdit={handleTaskClick}
                  onDelete={handleDeleteTask}
                  onTaskClick={handleTaskClick}
                  emptyState={
                    <div className="text-center py-4">
                      <p className="text-slate-500 text-sm">No upcoming tasks</p>
                    </div>
                  }
                />
              </CardBody>
            </Card>
          </motion.div>
        </div>
      </div>

      {/* Task Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={selectedTask ? 'Edit Task' : 'Create New Task'} size="lg">
        <div className="px-6 py-4 space-y-4">
          <Input label="Title" placeholder="Task title" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required />
          <TextArea label="Description" placeholder="Task description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows={3} />

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Priority"
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
              options={[
                { value: 'LOW', label: 'Low' },
                { value: 'MEDIUM', label: 'Medium' },
                { value: 'HIGH', label: 'High' },
                { value: 'URGENT', label: 'Urgent' },
              ]}
            />
            <Select
              label="Status"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              options={[
                { value: 'PENDING', label: 'Pending' },
                { value: 'IN_PROGRESS', label: 'In Progress' },
                { value: 'REVIEW', label: 'Review' },
                { value: 'COMPLETED', label: 'Completed' },
              ]}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveTask}>
              {selectedTask ? 'Update' : 'Create'} Task
            </Button>
          </div>
        </div>
      </Modal>
    </Layout>
  );
}
