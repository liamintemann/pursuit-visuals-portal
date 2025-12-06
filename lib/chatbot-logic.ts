
import { AppData, VideoStatus } from "./storage";

export interface ChatMessage {
    id: string;
    sender: 'user' | 'bot';
    text: string;
    timestamp: Date;
}

export function processChatQuery(query: string, data: AppData): string {
    const q = query.toLowerCase();

    // Greeting
    if (q.includes('hi') || q.includes('hello')) {
        return `Hello ${data.client.name}! How can I help you with your content content today?`;
    }

    // Status Queries
    if (q.includes('status') || q.includes('how many')) {
        const planning = data.videos.filter(v => v.status === 'Planning').length;
        const ready = data.videos.filter(v => v.status === 'Ready').length;
        const approved = data.videos.filter(v => v.status === 'Approved').length;

        return `Here's your status update: You have ${planning} videos in planning, ${ready} ready for review, and ${approved} approved/uploaded.`;
    }

    // Pending items
    if (q.includes('pending') || q.includes('review') || q.includes('approve')) {
        const pending = data.videos.filter(v => v.status === 'Ready');
        if (pending.length === 0) return "You're all caught up! No videos are waiting for approval.";
        return `You have ${pending.length} video(s) waiting for approval: ${pending.map(v => v.title).join(', ')}. Go to the Approvals tab to review them.`;
    }

    // Schedule
    if (q.includes('shoot') || q.includes('date') || q.includes('calendar')) {
        const nextShoot = data.videos.find(v => v.shoot_date);
        if (nextShoot) return `Your next shoot is scheduled for ${nextShoot.shoot_date} covering "${nextShoot.title}".`;
        return "You don't have any specific shoot dates locked in yet. Check the Strategy tab to schedule one!";
    }

    // Pricing/Retainer (Hardcoded knowledge based on previous context)
    if (q.includes('price') || q.includes('cost') || q.includes('retainer')) {
        return "Your retainer includes 4 videos per month. Extra videos can be requested at a discounted rate via the Requests tab.";
    }

    // Fallback
    return "I can help you check video status, upcoming dates, or pending approvals. Try asking 'What's pending?' or 'Next shoot date'.";
}
