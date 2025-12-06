
import Link from "next/link";
import { getData, updateVideo, VideoItem, VideoStatus } from "@/lib/storage";
import { getCurrentRole } from "@/lib/auth";
import { Card, StatusBadge, Button, Label, Input } from "@/components/ui/index";
import { Plus, Calendar, Video, Archive, Trash2, Edit } from "lucide-react";
import { format, parseISO } from "date-fns";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export const dynamic = 'force-dynamic';

export default async function ContentPlan() {
    const { videos, monthPlan } = getData();
    const role = await getCurrentRole();
    const isAdmin = role === 'admin';

    // Logic: 4 Standard Slots. 
    // 'Extra' videos are separate. 
    // 'Archived' videos are separate.

    const standardVideos = videos.filter(v => !v.is_extra && v.status !== 'Archived');
    const extraVideos = videos.filter(v => v.is_extra && v.status !== 'Archived');
    const archivedVideos = videos.filter(v => v.status === 'Archived');

    const slots = [1, 2, 3, 4]; // Fixed 4 slots for standard content

    // Actions
    async function createVideoInSlot() {
        'use server';
        // Create an empty "Placeholder" video
        const newVideo: VideoItem = {
            id: `video-${Date.now()}`,
            month_plan_id: monthPlan.id,
            title: "Untitled Video",
            objective: "",
            platforms: ["Instagram"],
            description: "",
            shot_ideas: "",
            status: "Planning",
            is_extra: false,
            price: 0,
            dropbox_status: 'pending',
            feedback_rounds: 0
        };
        updateVideo(newVideo);
        revalidatePath('/plan');
        redirect(`/video/${newVideo.id}`); // Go to edit immediately
    }

    async function requestExtraVideo() {
        'use server';
        // Create an EXTRA video
        const newVideo: VideoItem = {
            id: `video-extra-${Date.now()}`,
            month_plan_id: monthPlan.id,
            title: "Extra Video Request",
            objective: "",
            platforms: ["Instagram"],
            description: "",
            shot_ideas: "",
            status: "Planning",
            is_extra: true,
            // Assuming rate is 350 based on context, in real app get from pricing model
            price: 350,
            dropbox_status: 'pending',
            feedback_rounds: 0
        };
        updateVideo(newVideo);
        revalidatePath('/plan');
        redirect(`/video/${newVideo.id}`);
    }

    async function archiveVideo(formData: FormData) {
        'use server';
        const videoId = formData.get('videoId') as string;
        const videoToArchive = videos.find(v => v.id === videoId);
        if (videoToArchive) {
            updateVideo({ ...videoToArchive, status: 'Archived' });
            revalidatePath('/plan');
        }
    }

    async function restoreVideo(formData: FormData) {
        'use server';
        const videoId = formData.get('videoId') as string;
        const videoToRestore = videos.find(v => v.id === videoId);
        if (videoToRestore) {
            // Restore to 'Planning'
            updateVideo({ ...videoToRestore, status: 'Planning' });
            revalidatePath('/plan');
        }
    }

    // Checking if slots are full (4 standard videos active)
    const slotsFull = standardVideos.length >= 4;

    return (
        <div className="space-y-12">

            {/* Standard Plan Section */}
            <section>
                <div className="mb-6 flex justify-between items-end">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight">Monthly Content Slots</h2>
                        <p className="text-gray-500">4 videos included in the retainer.</p>
                    </div>
                    {slotsFull && (
                        <div className="text-sm text-amber-600 bg-amber-50 px-3 py-1 rounded-full font-medium border border-amber-200">
                            Retainer Full. Additional videos are extras.
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {slots.map((slotNum, i) => {
                        const video = standardVideos[i];

                        if (video) {
                            // Occupied Slot
                            return (
                                <div key={video.id} className="relative group">
                                    <Link href={`/video/${video.id}`} className="block h-full">
                                        <Card className="h-full border-l-4 border-l-blue-500 hover:border-blue-400 transition-all cursor-pointer">
                                            <div className="flex justify-between items-start mb-3">
                                                <div className="flex items-center gap-2">
                                                    <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-1 rounded">SLOT {slotNum}</span>
                                                    <StatusBadge status={video.status} />
                                                </div>
                                            </div>
                                            <h3 className="text-lg font-bold text-gray-900 mb-1">{video.title || "Untitled Video"}</h3>
                                            <p className="text-sm text-gray-500 line-clamp-2 min-h-[40px]">
                                                {video.description || "No description yet. Click to add details."}
                                            </p>

                                            <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                                                <div className="flex gap-3">
                                                    {video.shoot_date && <span className="flex items-center"><Video className="w-3 h-3 mr-1" /> {format(parseISO(video.shoot_date), "MMM d")}</span>}
                                                    {video.publish_target_date && <span className="flex items-center"><Calendar className="w-3 h-3 mr-1" /> {format(parseISO(video.publish_target_date), "MMM d")}</span>}
                                                </div>
                                                <div className="flex items-center text-blue-600 font-medium group-hover:translate-x-1 transition-transform">
                                                    Edit Details <Edit className="w-3 h-3 ml-1" />
                                                </div>
                                            </div>
                                        </Card>
                                    </Link>

                                    {isAdmin && (
                                        <div className="absolute top-4 right-4 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <form action={archiveVideo}>
                                                <input type="hidden" name="videoId" value={video.id} />
                                                <button title="Archive Video" className="p-2 bg-white text-gray-400 hover:text-red-500 border border-gray-200 rounded-md shadow-sm hover:bg-gray-50">
                                                    <Archive className="w-4 h-4" />
                                                </button>
                                            </form>
                                        </div>
                                    )}
                                </div>
                            );
                        } else {
                            // Empty Slot
                            // If slots are full (meaning we have used up 4 slots already, but we are inside map loop?), 
                            // Wait, if slotsFull is true, standardVideos.length >= 4. 
                            // But we are mapping [1,2,3,4]. If standardVideos has 4 items, we will NEVER hit this else block for the first 4 iterations.
                            // If standardVideos has < 4, we will hit this.

                            // So this block is ONLY for filling the RETAINER slots.
                            return (
                                <div key={`slot-${slotNum}`} className="h-full min-h-[200px] border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center p-6 text-center bg-gray-50/50">
                                    <span className="text-xs font-bold text-gray-400 mb-2">SLOT {slotNum}</span>
                                    <h3 className="text-gray-500 font-medium mb-4">Empty Slot</h3>

                                    <form action={createVideoInSlot}>
                                        <Button variant="outline" className="border-dashed border-gray-300 text-gray-600 hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50">
                                            <Plus className="w-4 h-4 mr-2" />
                                            Fill Slot (Retainer)
                                        </Button>
                                    </form>
                                </div>
                            );
                        }
                    })}
                </div>

                {/* Specific logic for when slots are full - Offer Extra Video creation */}
                {slotsFull && (
                    <div className="mt-8 p-6 bg-gradient-to-r from-gray-900 to-gray-800 rounded-xl text-white flex justify-between items-center shadow-lg">
                        <div>
                            <h3 className="text-lg font-bold">Need more content?</h3>
                            <p className="text-gray-400 text-sm">You've used all 4 retainer slots. Add an extra video.</p>
                        </div>
                        <form action={requestExtraVideo}>
                            <Button className="bg-yellow-500 hover:bg-yellow-600 text-black font-bold border-none">
                                <Plus className="w-4 h-4 mr-2" /> Request Extra (+$350)
                            </Button>
                        </form>
                    </div>
                )}
            </section>

            {/* Extras Section */}
            {extraVideos.length > 0 && (
                <section>
                    <h2 className="text-xl font-bold tracking-tight mb-4 flex items-center">
                        Requests & Extras
                        <span className="ml-2 bg-yellow-100 text-yellow-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">{extraVideos.length}</span>
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {extraVideos.map(video => (
                            <Link key={video.id} href={`/video/${video.id}`} className="block">
                                <Card className="hover:border-yellow-400 transition-colors border-l-4 border-l-yellow-400">
                                    <div className="flex justify-between mb-2">
                                        <StatusBadge status={video.status} />
                                        <span className="text-sm font-medium text-gray-600 box-content px-2 py-1 bg-gray-100 rounded">${video.price}</span>
                                    </div>
                                    <h3 className="font-semibold">{video.title}</h3>
                                </Card>
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {/* Archive Section (Admin Only) */}
            {isAdmin && archivedVideos.length > 0 && (
                <section className="pt-8 border-t border-gray-200">
                    <h2 className="text-lg font-semibold text-gray-500 mb-4 flex items-center gap-2">
                        <Archive className="w-4 h-4" />
                        Archived Content
                    </h2>
                    <div className="space-y-2 opacity-75">
                        {archivedVideos.map(video => (
                            <div key={video.id} className="flex items-center justify-between p-3 bg-gray-50 border border-gray-100 rounded-lg group">
                                <div className="flex items-center gap-3">
                                    <StatusBadge status={video.status} />
                                    <span className="text-gray-600 line-through text-sm">{video.title}</span>
                                </div>
                                <form action={restoreVideo}>
                                    <input type="hidden" name="videoId" value={video.id} />
                                    <Button variant="ghost" size="sm" className="text-blue-500 hover:bg-blue-50 hover:text-blue-700 h-8">
                                        <RefreshCw className="w-3 h-3 mr-2" /> Restore
                                    </Button>
                                </form>
                            </div>
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
}

// Added missing import
import { RefreshCw } from "lucide-react";
