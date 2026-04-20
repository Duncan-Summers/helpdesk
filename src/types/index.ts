export type UserRole = 'requester' | 'agent' | 'admin';
export type TicketStatus = 'open' | 'in_progress' | 'pending' | 'resolved' | 'closed';
export type TicketPriority = 'low' | 'medium' | 'high' | 'critical';
export type EventType = 'status_change' | 'assigned' | 'priority_change' | 'comment_added';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  department: string | null;
  created_at: Date;
}

export interface Asset {
  id: string;
  name: string;
  type: string | null;
  assigned_to: string | null;
  serial_num: string | null;
}

export interface Category {
  id: number;
  name: string;
  parent_id: number | null;
}

export interface SlaPolicy {
  id: number;
  name: string;
  priority: TicketPriority;
  response_hours: number;
  resolution_hours: number;
}

export interface Ticket {
  id: string;
  title: string;
  description: string | null;
  status: TicketStatus;
  priority: TicketPriority;
  requester_id: string;
  assigned_to: string | null;
  category_id: number | null;
  asset_id: string | null;
  sla_policy_id: number | null;
  due_at: Date | null;
  resolved_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface Comment {
  id: string;
  ticket_id: string;
  author_id: string;
  body: string;
  internal: boolean;
  created_at: Date;
}

export interface Attachment {
  id: string;
  ticket_id: string | null;
  comment_id: string | null;
  filename: string;
  url: string;
  uploaded_by: string | null;
  created_at: Date;
}

export interface TicketEvent {
  id: string;
  ticket_id: string;
  actor_id: string | null;
  event_type: EventType;
  old_value: string | null;
  new_value: string | null;
  created_at: Date;
}

export interface KbArticle {
  id: string;
  title: string;
  body: string;
  category_id: number | null;
  author_id: string | null;
  published: boolean;
  created_at: Date;
  updated_at: Date;
}

// API shapes
export interface CreateTicketInput {
  title: string;
  description?: string;
  priority?: TicketPriority;
  category_id?: number;
  asset_id?: string;
  requester_id: string;
}

export interface UpdateTicketInput {
  title?: string;
  description?: string;
  status?: TicketStatus;
  priority?: TicketPriority;
  assigned_to?: string | null;
  category_id?: number | null;
  asset_id?: string | null;
}

export interface CreateCommentInput {
  ticket_id: string;
  author_id: string;
  body: string;
  internal?: boolean;
}

export interface TicketWithRelations extends Ticket {
  requester?: User;
  assignee?: User;
  category?: Category;
  asset?: Asset;
  comments?: Comment[];
}
