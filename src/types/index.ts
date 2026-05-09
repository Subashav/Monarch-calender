export type UserRole = 'ADMIN' | 'USER' | 'GUEST';
export type TeamRole = 'OWNER' | 'ADMIN' | 'MEMBER' | 'GUEST';
export type TaskStatus = 'PENDING' | 'IN_PROGRESS' | 'REVIEW' | 'COMPLETED' | 'ARCHIVED';
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export interface User {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export interface Team {
  id: string;
  name: string;
  description: string | null;
  image: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: Priority;
  dueDate: Date | null;
  startDate: Date | null;
  completedAt: Date | null;
  teamId: string;
  createdById: string;
  assignedToId: string | null;
  createdAt: Date;
  updatedAt: Date;
  createdBy?: User;
  assignedTo?: User | null;
  tags?: Tag[];
  comments?: Comment[];
}

export interface Event {
  id: string;
  title: string;
  description: string | null;
  startTime: Date;
  endTime: Date;
  allDay: boolean;
  teamId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Comment {
  id: string;
  content: string;
  taskId: string;
  userId: string;
  user?: User;
  createdAt: Date;
  updatedAt: Date;
}

export interface Activity {
  id: string;
  type: 'TASK_CREATED' | 'TASK_UPDATED' | 'TASK_COMPLETED' | 'TASK_ASSIGNED' | 'TASK_DELETED' | 'COMMENT_ADDED' | 'TEAM_CREATED' | 'MEMBER_JOINED' | 'MEMBER_LEFT';
  content: string | null;
  teamId: string;
  userId: string;
  taskId: string | null;
  user?: User;
  createdAt: Date;
}

export interface Notification {
  id: string;
  type: 'TASK_ASSIGNED' | 'TASK_COMPLETED' | 'TASK_OVERDUE' | 'COMMENT_ADDED' | 'TEAM_INVITE' | 'REMINDER';
  title: string;
  message: string;
  read: boolean;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}
