
import { VideoItem, getData } from "@/lib/storage";
import { parseISO, isAfter, closestTo } from "date-fns";

export async function getDashboardData() {
    const data = getData();

    // Calculate status counts
    const statusCounts = data.videos.reduce((acc, video) => {
        acc[video.status] = (acc[video.status] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    // Find next important date
    const today = new Date();
    const dates = data.videos.flatMap(v => [
        v.shoot_date ? parseISO(v.shoot_date) : null,
        v.publish_target_date ? parseISO(v.publish_target_date) : null
    ]).filter((d): d is Date => d !== null && isAfter(d, today));

    const nextDate = dates.length > 0 ? closestTo(today, dates) : null;

    return { ...data, statusCounts, nextDate };
}
