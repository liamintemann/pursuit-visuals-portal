
import Link from "next/link";
import { getData, updateVideo, deleteVideo, VideoItem, VideoStatus } from "@/lib/storage";
import { getCurrentRole } from "@/lib/auth";
import { Card, StatusBadge, Button, Label, Input, Textarea } from "@/components/ui/index";
import { Plus, Calendar, Video, Archive, Trash2, Edit, RefreshCw, CheckCircle, XCircle, DollarSign } from "lucide-react";
import { format, parseISO } from "date-fns";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export const dynamic = 'force-dynamic';

export default async function ContentPlan({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
    const { videos, monthPlan, pricing } = getData();
    const role = await getCurrentRole();
    const isAdmin = role === 'admin';

    const standardVideos = videos.filter(v => !v.is_extra && v.status !== 'Archived' && v.status !== 'Pending');
    const pendingVideos = videos.filter(v => v.status === 'Pending');
    const extraVideos = videos.filter(v => v.is_extra && v.status !== 'Archived');
    const archivedVideos = videos.filter(v => v.status === 'Archived');

    const usedSlots = standardVideos.length;
    const availableSlots = pricing.included_videos - usedSlots;
    const slots = [1, 2, 3, 4];

    // Await searchParams and determine active tab
    const params = await searchParams;
    const defaultTab = isAdmin && pendingVideos.length > 0 ? 'requests' : 'new';
    const activeTab = params.tab || defaultTab;

    async function requestVideo(formData: FormData) {
        'use server';

        try {
            const title = formData.get('title') as string;
            const objective = formData.get('objective') as string;
            const description = formData.get('description') as string;

            // Validate inputs
            const { sanitizeInput, validateTitle, validateDescription } = await import('@/lib/validation');

            const titleValidation = validateTitle(title);
            if (!titleValidation.valid) {
                throw new Error(titleValidation.error);
            }

            const descValidation = validateDescription(description);
            if (!descValidation.valid) {
                throw new Error(descValidation.error);
            }

            // Smart slot detection
            const currentUsedSlots = videos.filter(v => !v.is_extra && v.status !== 'Archived' && v.status !== 'Pending').length;
            const hasAvailableSlot = currentUsedSlots < pricing.included_videos;

            const newVideo: VideoItem = {
                id: `video-${crypto.randomUUID()}`,
                month_plan_id: monthPlan.id,
                title: sanitizeInput(title),
                objective: sanitizeInput(objective || ''),
                platforms: ["Instagram", "TikTok"],
                description: sanitizeInput(description || ''),
                shot_ideas: "",
                status: isAdmin ? "Planning" : "Pending",
                is_extra: !hasAvailableSlot,
                price: hasAvailableSlot ? 0 : pricing.extra_video_rate,
                dropbox_status: 'pending',
                feedback_rounds: 0
            };

            updateVideo(newVideo);
            revalidatePath('/plan');

            if (isAdmin) {
                redirect(`/video/${newVideo.id}`);
            }
        } catch (error) {
            console.error('Error creating video:', error);
            // In production, you might want to redirect to an error page
            // For now, just rethrow to show the error
            throw error;
        }
    }

    async function createVideoInSlot() {
        'use server';
        const newVideo: VideoItem = {
            id: `video-${crypto.randomUUID()}`,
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
        redirect(`/video/${newVideo.id}`);
    }

    async function approvePendingVideo(formData: FormData) {
        'use server';
        try {
            const videoId = formData.get('videoId') as string;
            const video = videos.find(v => v.id === videoId);
            if (video) {
                updateVideo({ ...video, status: 'Planning' });
                revalidatePath('/plan');
            }
        } catch (error) {
            console.error('Error approving video:', error);
            throw error;
        }
    }

    async function denyPendingVideo(formData: FormData) {
        'use server';
        try {
            const videoId = formData.get('videoId') as string;
            deleteVideo(videoId);
            revalidatePath('/plan');
        } catch (error) {
            console.error('Error denying video:', error);
            throw error;
        }
    }

    async function archiveVideo(formData: FormData) {
        'use server';
        try {
            const videoId = formData.get('videoId') as string;
            const videoToArchive = videos.find(v => v.id === videoId);
            if (videoToArchive) {
                updateVideo({ ...videoToArchive, status: 'Archived' });
                revalidatePath('/plan');
            }
        } catch (error) {
            console.error('Error archiving video:', error);
            throw error;
        }
    }

    async function restoreVideo(formData: FormData) {
        'use server';
        try {
            const videoId = formData.get('videoId') as string;
            const videoToRestore = videos.find(v => v.id === videoId);
            if (videoToRestore) {
                updateVideo({ ...videoToRestore, status: 'Planning' });
                revalidatePath('/plan');
            }
        } catch (error) {
            console.error('Error restoring video:', error);
            throw error;
        }
    }

    async function permanentlyDelete(formData: FormData) {
        'use server';
        try {
            const videoId = formData.get('videoId') as string;
            if (videoId) {
                deleteVideo(videoId);
                revalidatePath('/plan');
            }
        } catch (error) {
            console.error('Error deleting video:', error);
            throw error;
        }
    }

    const tabs = [
        ...(isAdmin ? [{ id: 'requests', label: `Requests${pendingVideos.length > 0 ? ` (${pendingVideos.length})` : ''}` }] : []),
        { id: 'new', label: isAdmin ? 'Add New' : 'Request New' },
        ...(extraVideos.length > 0 ? [{ id: 'extras', label: `Extras (${extraVideos.length})` }] : []),
        ...(isAdmin && archivedVideos.length > 0 ? [{ id: 'archived', label: `Archived (${archivedVideos.length})` }] : []),
    ];

    return (
        <div className="space-y-8">
            {/* Header with Slot Counter */}
            <div className="flex justify-between items-end">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Content Plan</h2>
                    <p className="text-gray-500 mt-1">{monthPlan.label}</p>
                </div>
                <div className={`px-4 py-2 rounded-full text-sm font-medium ${availableSlots > 0 ? 'bg-blue-50 text-blue-700 border border-blue-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                    {usedSlots} / {pricing.included_videos} Slots Used
                </div>
            </div>

            {/* Video Slots */}
            <section>
                <h3 className="text-xl font-bold mb-4">Monthly Content Slots</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {slots.map((slotNum) => {
                        const video = standardVideos[slotNum - 1];
                        if (video) {
                            return (
                                <div key={video.id} className="block group relative">
                                    <Link href={`/video/${video.id}`}>
                                        <Card className="h-full hover:border-blue-300 transition-colors relative">
                                            <span className="absolute top-3 right-3 text-xs font-bold text-gray-400">SLOT {slotNum}</span>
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
                                    {isAdmin && (
                                        <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <form action={archiveVideo}>
                                                <input type="hidden" name="videoId" value={video.id} />
                                                <Button
                                                    type="submit"
                                                    size="sm"
                                                    variant="outline"
                                                    className="bg-white text-gray-600 border-gray-300 hover:bg-gray-50 hover:text-red-600 hover:border-red-300"
                                                >
                                                    <Archive className="w-3 h-3 mr-1" />
                                                    Archive
                                                </Button>
                                            </form>
                                        </div>
                                    )}
                                </div>
                            );
                        } else {
                            return (
                                <div key={`slot-${slotNum}`} className="h-full min-h-[160px] border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center p-6 text-center bg-gray-50/50">
                                    <span className="text-xs font-bold text-gray-400 mb-2">SLOT {slotNum}</span>
                                    <h3 className="text-gray-500 font-medium mb-4">Empty Slot</h3>
                                    {isAdmin && (
                                        <form action={createVideoInSlot}>
                                            <Button variant="outline" className="border-dashed border-gray-300 text-gray-600 hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50">
                                                <Plus className="w-4 h-4 mr-2" />
                                                Add Video
                                            </Button>
                                        </form>
                                    )}
                                </div>
                            );
                        }
                    })}
                </div>
            </section>

            {/* Tabbed Section */}
            <div className="mt-8">
                {/* Tab Navigation */}
                <div className="border-b border-gray-200 mb-6">
                    <div className="flex gap-4">
                        {tabs.map(tab => (
                            <Link
                                key={tab.id}
                                href={`/plan?tab=${tab.id}`}
                                className={`px-4 py-2 -mb-px text-sm font-medium border-b-2 transition-colors ${activeTab === tab.id
                                    ? 'border-blue-600 text-blue-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    }`}
                            >
                                {tab.label}
                            </Link>
                        ))}
                    </div>
                </div>

                {/* Tab Content */}
                <div>
                    {activeTab === 'requests' && isAdmin && (
                        <div className="space-y-4">
                            {pendingVideos.length === 0 ? (
                                <div className="text-center py-12 text-gray-500">
                                    <Calendar className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                                    <p>No pending requests</p>
                                </div>
                            ) : (
                                pendingVideos.map((video) => (
                                    <Card key={video.id} className="bg-amber-50/50 border-amber-200">
                                        <div className="flex justify-between items-start mb-3">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <h4 className="font-medium text-gray-900">{video.title}</h4>
                                                    {video.is_extra ? (
                                                        <span className="text-xs px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full border border-amber-200">
                                                            Extra - ${video.price}
                                                        </span>
                                                    ) : (
                                                        <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded-full border border-green-200">
                                                            Free Slot
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-sm text-gray-600">{video.description}</p>
                                                {video.objective && <p className="text-xs text-gray-500 mt-1">Objective: {video.objective}</p>}
                                            </div>
                                        </div>
                                        <div className="flex gap-2 mt-4">
                                            <form action={approvePendingVideo} className="flex-1">
                                                <input type="hidden" name="videoId" value={video.id} />
                                                <Button type="submit" size="sm" className="w-full bg-green-600 hover:bg-green-700">
                                                    <CheckCircle className="w-4 h-4 mr-2" />
                                                    Approve & Add to Slot
                                                </Button>
                                            </form>
                                            <form action={denyPendingVideo}>
                                                <input type="hidden" name="videoId" value={video.id} />
                                                <Button type="submit" size="sm" variant="outline" className="border-red-600 text-red-600 hover:bg-red-50">
                                                    <XCircle className="w-4 h-4 mr-2" />
                                                    Deny
                                                </Button>
                                            </form>
                                        </div>
                                    </Card>
                                ))
                            )}
                        </div>
                    )}

                    {activeTab === 'new' && (
                        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-100">
                            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                                <Plus className="h-5 w-5 text-blue-600" />
                                {isAdmin ? "Add New Video" : "Request New Video"}
                            </h3>
                            <form action={requestVideo} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="title">Video Title / Topic</Label>
                                    <Input id="title" name="title" placeholder="e.g., Summer Sale Announcement" required />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="objective">Objective</Label>
                                    <Input id="objective" name="objective" placeholder="e.g., Drive conversions" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="description">Brief Description</Label>
                                    <Textarea id="description" name="description" placeholder="Describe the concept..." rows={3} />
                                </div>

                                {!isAdmin && (
                                    <div className={`p-3 rounded-lg text-sm ${availableSlots > 0 ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-amber-50 text-amber-800 border border-amber-200'}`}>
                                        {availableSlots > 0 ? (
                                            <p className="flex items-center gap-2">
                                                <CheckCircle className="h-4 w-4" />
                                                <span>This will use 1 of your {availableSlots} available retainer slot(s) - <strong>No charge!</strong></span>
                                            </p>
                                        ) : (
                                            <p className="flex items-center gap-2">
                                                <DollarSign className="h-4 w-4" />
                                                <span>All slots used. This will be an <strong>Extra Video (${pricing.extra_video_rate})</strong> added to your invoice.</span>
                                            </p>
                                        )}
                                    </div>
                                )}

                                <Button type="submit" className="w-full">
                                    {isAdmin ? "Add to Plan" : "Submit Request"}
                                </Button>
                            </form>
                        </Card>
                    )}

                    {activeTab === 'extras' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {extraVideos.map((video) => (
                                <Link key={video.id} href={`/video/${video.id}`} className="block group">
                                    <Card className="h-full bg-amber-50/30 border-amber-200 hover:border-amber-300 transition-colors">
                                        <div className="flex justify-between items-start mb-2">
                                            <StatusBadge status={video.status} />
                                            <span className="text-sm font-medium text-amber-700">${video.price}</span>
                                        </div>
                                        <h4 className="text-lg font-medium text-gray-900 group-hover:text-amber-700 transition-colors">{video.title}</h4>
                                        <p className="text-sm text-gray-500 mt-1 line-clamp-2">{video.description}</p>
                                    </Card>
                                </Link>
                            ))}
                        </div>
                    )}

                    {activeTab === 'archived' && isAdmin && (
                        <div className="space-y-2">
                            {archivedVideos.map((video) => (
                                <div key={video.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100">
                                    <div>
                                        <h4 className="text-sm font-medium text-gray-700">{video.title}</h4>
                                        <p className="text-xs text-gray-500">{video.status}</p>
                                    </div>
                                    <div className="flex gap-2">
                                        <form action={restoreVideo}>
                                            <input type="hidden" name="videoId" value={video.id} />
                                            <Button type="submit" size="sm" variant="outline">
                                                <RefreshCw className="w-3 h-3" />
                                            </Button>
                                        </form>
                                        <form action={permanentlyDelete}>
                                            <input type="hidden" name="videoId" value={video.id} />
                                            <Button type="submit" size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50">
                                                <Trash2 className="w-3 h-3" />
                                            </Button>
                                        </form>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
