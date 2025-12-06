
import { getData } from "@/lib/storage";
import { Card } from "@/components/ui/index";
import { BarChart3, TrendingUp, Award, Lightbulb } from "lucide-react";
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default function AnalyticsPage() {
    const { analytics, videos } = getData();
    const topVideo = videos.find(v => v.id === analytics.top_video_id);

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-2xl font-bold tracking-tight">Analytics & Insights</h2>
                <p className="text-gray-500">Monthly performance overview.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="bg-white">
                    <div className="flex items-center space-x-2 text-gray-500 mb-2">
                        <BarChart3 className="h-4 w-4" />
                        <span className="text-sm font-medium">Total Views</span>
                    </div>
                    <p className="text-3xl font-bold text-gray-900">{analytics.views_total.toLocaleString()}</p>
                </Card>
                <Card className="bg-white">
                    <div className="flex items-center space-x-2 text-gray-500 mb-2">
                        <TrendingUp className="h-4 w-4" />
                        <span className="text-sm font-medium">Avg. Engagement</span>
                    </div>
                    <p className="text-3xl font-bold text-gray-900">{analytics.engagement_rate}</p>
                </Card>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Top Performer */}
                <Card className="border-l-4 border-l-yellow-400">
                    <div className="flex items-center space-x-2 text-yellow-600 mb-4">
                        <Award className="h-5 w-5" />
                        <h3 className="font-semibold">Top Performing Video</h3>
                    </div>
                    {topVideo ? (
                        <div>
                            <h4 className="text-lg font-medium text-gray-900">{topVideo.title}</h4>
                            <p className="text-sm text-gray-500 mt-1">{topVideo.objective} • {topVideo.platforms.join(", ")}</p>
                            <div className="mt-4">
                                <Link href={`/video/${topVideo.id}`} className="text-sm font-medium text-blue-600 hover:underline">
                                    View Details &rarr;
                                </Link>
                            </div>
                        </div>
                    ) : (
                        <p className="text-gray-500">Not enough data yet.</p>
                    )}
                </Card>

                {/* Strategy */}
                <Card className="bg-blue-50/50 border-blue-100">
                    <div className="flex items-center space-x-2 text-blue-700 mb-4">
                        <Lightbulb className="h-5 w-5" />
                        <h3 className="font-semibold">Next Month Recommendations</h3>
                    </div>
                    <p className="text-gray-700 leading-relaxed">{analytics.recommendations}</p>
                </Card>
            </div>
        </div>
    );
}
