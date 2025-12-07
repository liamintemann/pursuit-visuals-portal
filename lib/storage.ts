import fs from 'fs';
import path from 'path';

const DATA_FILE = path.join(process.cwd(), 'data', 'current_month.json');

export type VideoStatus = 'Planning' | 'Scheduled' | 'Filmed' | 'Editing' | 'Ready' | 'Approved' | 'Archived' | 'Pending';
export interface LifestyleMeta {
    // Messaging & Strategy
    messaging_angle?: string;
    emotional_tone?: string;
    brand_pillar?: string; // e.g. "Gratitude", "Expertise"
    value_prop?: string; // e.g. "Authority", "Community"

    // Series
    series_name?: string;
    series_episode?: number;
    strategic_purpose?: string;

    // Visuals & Production
    broll_needs?: string;
    primary_locations?: string[];
    seasonal_context?: string;
    color_grading?: string;
    audio_style?: string; // "voiceover", "asmr", "music"

    // Platform Specifics
    aspect_ratio?: '9:16' | '16:9' | '1:1' | '4:5';
    caption_draft?: string;
    hashtags?: string[];
    platform_variants?: Record<string, string>; // { "tiktok": "url/note", "ig": "url/note" }

    // Conversion
    hook_ideas?: string[];
    cta_text?: string;
    cta_strength?: 'soft' | 'medium' | 'strong';
}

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
    lifestyle?: LifestyleMeta; // v8 Extension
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

export interface FileItem {
    id: string;
    name: string;
    type: 'file' | 'folder';
    size?: string;
    items?: number;
    date: string;
    description?: string;
    link?: string;
    video_id?: string; // Optional assignment to a video slot
}

export interface AppData {
    client: Client;
    monthPlan: MonthPlan;
    meeting: Meeting;
    videos: VideoItem[];
    analytics: Analytics;
    pricing: Pricing;
    files: FileItem[];
}

// In-memory cache to prevent EROFS crashes and allow temporary persistence on Vercel
let CACHE: AppData | null = null;

export function getData(): AppData {
    if (CACHE) return CACHE;

    if (!fs.existsSync(DATA_FILE)) {
        // Fallback for Vercel if file completely missing, though it should be there as asset
        throw new Error('Data file not found');
    }
    try {
        const fileContent = fs.readFileSync(DATA_FILE, 'utf-8');
        CACHE = JSON.parse(fileContent) as AppData;
        // Ensure files exists
        if (!CACHE.files) CACHE.files = [];
        return CACHE;
    } catch (error) {
        console.error("Error reading data:", error);
        throw error;
    }
}

export function saveData(data: AppData): void {
    // 1. Update In-Memory Cache (Always succeeds)
    CACHE = data;

    // 2. Try persisting to disk (Will fail on Vercel, succeed on Local)
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (error: any) {
        // Ignore EROFS (Read-only file system)
        if (error.code === 'EROFS' || error.syscall === 'open') {
            console.warn("Read-only file system detected. Data saved to memory only.");
        } else {
            console.error("Error saving data:", error);
        }
    }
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

export function deleteVideo(videoId: string): void {
    const data = getData();
    data.videos = data.videos.filter(v => v.id !== videoId);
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

// File Actions
export function addFile(file: FileItem): void {
    const data = getData();
    data.files.push(file);
    saveData(data);
}

export function deleteFile(fileId: string): void {
    const data = getData();
    data.files = data.files.filter(f => f.id !== fileId);
    saveData(data);
}

export function updateFile(file: FileItem): void {
    const data = getData();
    const index = data.files.findIndex((f) => f.id === file.id);
    if (index !== -1) {
        data.files[index] = file;
        saveData(data);
    }
}
