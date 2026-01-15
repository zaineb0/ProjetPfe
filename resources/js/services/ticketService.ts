import axios from 'axios';
export interface TicketMessage {
    id: number;
    user_id: number;
    message: string;
    created_at: string;
    attachments: TicketAttachment[];
    user: { name: string; avatar?: string };
}
export interface TicketAttachment {
    id: number;
    file_name: string;
    file_path: string;
}
export const ticketService = {
    createTicket: async (data: FormData) => {
        const response = await axios.post('/tickets', data, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },
    getMessages: async (ticketId: string): Promise<TicketMessage[]> => {
        const response = await axios.get(`/tickets/${ticketId}/messages`);
        return response.data;
    },
    getAttachments: async (ticketId: string): Promise<TicketAttachment[]> => {
        const response = await axios.get(`/tickets/${ticketId}/attachments`);
        return response.data;
    },
};