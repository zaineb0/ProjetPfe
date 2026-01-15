import { User } from './user';

export interface Category {
    id: number;
    name: string;
    color?: string;
}

export interface Ticket {
    id: number;
    ticket_number: string;
    subject: string;
    description: string;
    status: 'open' | 'in_progress' | 'pending' | 'resolved' | 'closed';
    priority: 'low' | 'normal' | 'high' | 'critical';
    country?: string;
    created_at: string;
    updated_at: string;
    user_id: number;
    assigned_to?: number;
    user?: User;
    creator?: User;
    assigned_to_user?: User; // renamed from assignedTo for clarity if needed, or stick to backend
    assignedTo?: User;
    category?: Category;
    company?: { id: number; name: string };
    messages?: TicketMessage[];
    attachments?: Attachment[];
    response_due_at?: string;
    resolution_due_at?: string;
}

export interface TicketMessage {
    id: number;
    user_id: number;
    message: string;
    is_internal: boolean;
    created_at: string;
    user?: User;
    attachments?: Attachment[];
}

export interface Attachment {
    id: number;
    filename: string;
    path: string;
    mime_type: string;
    size: number;
}
