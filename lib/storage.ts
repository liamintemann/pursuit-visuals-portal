
import fs from 'fs';
import path from 'path';

const DATA_FILE = path.join(process.cwd(), 'data', 'current_month.json');

export type VideoStatus = 'Planning' | 'Scheduled' | 'Filmed' | 'In Edit' | 'Ready' | 'Approved' | 'Posted' | 'Archived';

export interface VideoItem {
    id: string;
    month_plan_id: string;
    title: string;
    objective: string;
    platforms: string[];
    description: string;
    shot_ideas: string;
    status: VideoStatus;
    shoot_date?: string;
    edit_deadline?: string;
    publish_target_date?: string;
    draft_link?: string;
    final_link?: string;
    client_comments?: string;
    creator_notes?: string;
    // v2 fields
    is_extra?: boolean;
    price?: number;
    dropbox_status?: 'pending' | 'uploading' | 'uploaded';
    feedback_rounds?: number;
}

export interface Client {
    id: string;
    name: string;
    instagram_handle: string;
    tiktok_handle: string;
    notes?: string;
}

export interface Analytics {
    views_total: number;
    engagement_rate: string;
    top_video_id: string;
    recommendations: string;
}

export interface Pricing {
    retainer_base: number;
    included_videos: number;
    extra_video_rate: number;
    subscription_status: 'active' | 'inactive';
}

export interface MonthPlan {
    id: string;
    label: string;
    theme?: string;
    start_date: string;
    end_date: string;
    client_id: string;
    notes?: string;
    meeting_id?: string;
}

export interface Meeting {
    id: string;
    month_plan_id: string;
    title: string;
    date_time: string;
    location: string;
    agenda: string;
    summary: string;
    action_items: string;
    strategy_request_text?: string; // New field for client requests
}

export interface AppData {
    client: Client;
    monthPlan: MonthPlan;
    meeting: Meeting;
    videos: VideoItem[];
    analytics: Analytics;
    pricing: Pricing;
}

export function getData(): AppData {
    if (!fs.existsSync(DATA_FILE)) {
        throw new Error('Data file not found');
    }
    const fileContent = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(fileContent) as AppData;
}

export function saveData(data: AppData): void {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

export function updateVideo(video: VideoItem): void {
    const data = getData();
    const index = data.videos.findIndex((v) => v.id === video.id);
    if (index !== -1) {
        data.videos[index] = video;
    } else {
        data.videos.push(video);
    }
    saveData(data);
}

export function updateMeeting(meeting: Meeting): void {
    const data = getData();
    data.meeting = meeting;
    saveData(data);
}

export function updateClient(client: Client): void {
    const data = getData();
    data.client = client;
    saveData(data);
}

export function updatePricing(pricing: Pricing): void {
    const data = getData();
    data.pricing = pricing;
    saveData(data);
}
