
import Link from "next/link";
import { format, parseISO, isAfter, closestTo } from "date-fns";
import { getData } from "@/lib/storage";
import { getCurrentRole } from "@/lib/auth";
import { Card, StatusBadge, Button } from "@/components/ui/index";
import { NotificationBanner } from "@/components/NotificationBanner";
import { Calendar, ArrowRight, Video, Plus } from "lucide-react";

export const dynamic = 'force-dynamic';

export default async function Dashboard() {
  const data = getData();
  const { monthPlan, videos } = data;
  const role = await getCurrentRole();
  const isAdmin = role === 'admin';

  // Calculate status counts
  const statusCounts = videos.reduce((acc, video) => {
    acc[video.status] = (acc[video.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Find next important date
  const today = new Date();
  const dates = videos.flatMap(v => [
    v.shoot_date ? parseISO(v.shoot_date) : null,
    v.publish_target_date ? parseISO(v.publish_target_date) : null
  ]).filter((d): d is Date => d !== null && isAfter(d, today));
  const nextDate = dates.length > 0 ? closestTo(today, dates) : null;

  // Role-based logic
  const pendingApprovals = videos.filter(v => v.status === 'Ready').length;
  const draftsNeeded = videos.filter(v => v.status === 'Planning' || v.status === 'Filmed').length; // Admin focus

  return (
    <div className="space-y-8">
      {/* Notifications */}
      {role === 'client' && (
        <NotificationBanner
          type="approval"
          count={pendingApprovals}
          message={`You have ${pendingApprovals} video(s) waiting for your approval.`}
        />
      )}
      {isAdmin && (
        <div className="flex gap-4 mb-4">
          {/* Quick Admin Actions could go here */}
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-gray-900">{monthPlan.label}</h2>
          {monthPlan.theme && (
            <p className="text-gray-500 mt-2 text-lg">Theme: <span className="font-medium text-gray-800">{monthPlan.theme}</span></p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Next Important Date */}
        <Card className="bg-gradient-to-br from-gray-900 to-gray-800 text-white border-0">
          <div className="flex items-center space-x-2 text-gray-300 mb-2">
            <Calendar className="h-4 w-4" />
            <span className="text-sm font-medium">Next Milestone</span>
          </div>
          {nextDate ? (
            <div>
              <p className="text-3xl font-bold">{format(nextDate, "MMM d")}</p>
              <p className="text-gray-400 text-sm mt-1">{format(nextDate, "EEEE")}</p>
            </div>
          ) : (
            <p className="text-gray-400">No upcoming dates</p>
          )}
        </Card>

        {/* Status Summary */}
        <Card className="col-span-2">
          <h3 className="text-lg font-medium mb-4 text-gray-900">Content Status</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {Object.entries(statusCounts).map(([status, count]) => (
              <div key={status} className="bg-gray-50 rounded-lg p-3 text-center">
                <span className="block text-2xl font-bold text-gray-900">{count}</span>
                <span className="text-xs text-gray-500 uppercase tracking-wide">{status}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Video List */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold text-gray-900">
            {isAdmin ? "Manage Content" : "Your Content"}
          </h3>
          <div className="flex gap-2">
            {isAdmin && (
              <Link href="/requests">
                <Button size="sm" variant="default"><Plus className="w-4 h-4 mr-2" /> Add Video</Button>
              </Link>
            )}
            <Link href="/plan">
              <Button variant="ghost" size="sm" className="text-gray-500">View All <ArrowRight className="ml-1 h-4 w-4" /></Button>
            </Link>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {videos.map((video) => (
            <Link key={video.id} href={`/video/${video.id}`} className="block group">
              <Card className="h-full group-hover:border-gray-300 transition-colors relative overflow-hidden">
                {/* Visual Indicator for Action Needed */}
                {role === 'client' && video.status === 'Ready' && (
                  <div className="absolute top-0 right-0 w-3 h-3 bg-amber-500 rounded-bl-lg" />
                )}

                <div className="flex justify-between items-start mb-2">
                  <StatusBadge status={video.status} />
                  {video.publish_target_date && (
                    <span className="text-xs text-gray-400">
                      Target: {format(parseISO(video.publish_target_date), "MMM d")}
                    </span>
                  )}
                </div>
                <h4 className="text-lg font-medium text-gray-900 group-hover:text-blue-600 transition-colors">{video.title}</h4>
                <p className="text-sm text-gray-500 mt-1 line-clamp-2">{video.description}</p>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* Meeting Notes CTA */}
      <div className="mt-8">
        <Link href="/meeting">
          <Button variant="outline" className="w-full justify-between">
            <span>View Strategy Session Notes</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
