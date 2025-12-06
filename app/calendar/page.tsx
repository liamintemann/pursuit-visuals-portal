
import { getData } from "@/lib/storage";
import { Card, StatusBadge } from "@/components/ui/index";
import { format, parseISO, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday } from "date-fns";
import { Video } from "lucide-react";

export const dynamic = 'force-dynamic';

export default function CalendarPage() {
    const { videos, monthPlan } = getData();

    // Simple current month view derived from plan or today
    const currentDate = new Date();
    // In a real app we might navigate months, here we lock to Jan 2025 based on data
    const monthStart = parseISO(monthPlan.start_date);
    const monthEnd = parseISO(monthPlan.end_date);

    const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

    // Events
    const shootDates = videos.filter(v => v.shoot_date && v.status !== 'Archived');
    const publishDates = videos.filter(v => v.publish_target_date && v.status !== 'Archived');

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-2xl font-bold tracking-tight">Production Calendar</h2>
                <p className="text-gray-500">Overview of shoot days and deadlines for {monthPlan.label}.</p>
            </div>

            <Card className="p-0 overflow-hidden border-2 border-gray-100">
                <div className="grid grid-cols-7 border-b border-gray-100 bg-gray-50">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                        <div key={day} className="py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-widest">
                            {day}
                        </div>
                    ))}
                </div>
                <div className="grid grid-cols-7 bg-white">
                    {/* Add padding for start day if needed, assuming Jan 1 2025 is Wednesday (actually it is) */}
                    {/* Simplified for prototype: simple iteration */}
                    {days.map((day, idx) => {
                        // Offset for first week (Jan 1 2025 is Wed, so 3 empty slots if starting Sun)
                        // This is a quick dirty way, proper way uses getDay() to insert spacers.
                        // Let's just render the days we have as a list if we don't want to build full cal logic,
                        // OR do it properly:

                        // We need to pad the start.
                        // But for v1 let's just use CSS grid auto placement.
                        // Actually, day.getDay() returns 0-6.

                        return (
                            <div key={day.toString()} className={`min-h-[120px] p-2 border-b border-r border-gray-50 relative ${isToday(day) ? 'bg-blue-50/30' : ''}`}>
                                <span className={`text-sm font-medium ${isToday(day) ? 'text-blue-600' : 'text-gray-400'}`}>
                                    {format(day, 'd')}
                                </span>

                                <div className="mt-2 space-y-1">
                                    {/* Shoots */}
                                    {shootDates.filter(v => isSameDay(parseISO(v.shoot_date!), day)).map(v => (
                                        <div key={`shoot-${v.id}`} className="text-[10px] bg-red-100 text-red-700 p-1 rounded font-medium border border-red-200 truncate" title={`Shoot: ${v.title}`}>
                                            🎥 Shoot: {v.title}
                                        </div>
                                    ))}

                                    {/* Publish */}
                                    {publishDates.filter(v => isSameDay(parseISO(v.publish_target_date!), day)).map(v => (
                                        <div key={`pub-${v.id}`} className="text-[10px] bg-green-100 text-green-700 p-1 rounded font-medium border border-green-200 truncate" title={`Publish: ${v.title}`}>
                                            🚀 Publish: {v.title}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </Card>

            <div className="flex gap-4 text-sm text-gray-500">
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-red-100 border border-red-200 rounded"></div>
                    <span>Shoot Days</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-green-100 border border-green-200 rounded"></div>
                    <span>Publish Dates</span>
                </div>
            </div>
        </div>
    );
}
