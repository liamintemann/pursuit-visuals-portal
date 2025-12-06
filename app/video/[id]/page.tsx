
import { getData, updateVideo, VideoItem, VideoStatus } from "@/lib/storage";
import { getCurrentRole } from "@/lib/auth";
import { Card, Input, Label, Textarea, Button, StatusBadge } from "@/components/ui/index";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { CheckCircle2, CloudUpload, PlayCircle, RefreshCw, Upload, FileVideo, Share2 } from "lucide-react";

export const dynamic = 'force-dynamic';

export default async function VideoDetail({ params }: { params: Promise<{ id: string }> }) {
    const { videos } = getData();
    const role = await getCurrentRole();
    const isAdmin = role === 'admin';

    // Await params to access id
    const { id } = await params;
    const video = videos.find((v) => v.id === id);

    if (!video) {
        return (
            <div className="flex flex-col items-center justify-center p-12 text-center text-gray-500">
                <FileVideo className="w-12 h-12 mb-4 text-gray-300" />
                <h2 className="text-xl font-semibold text-gray-700">Video Not Found</h2>
                <p className="mt-2 text-sm">This video slot appears to be empty or deleted.</p>
                <a href="/plan" className="mt-6 text-blue-600 hover:underline">Return to Content Plan</a>
            </div>
        );
    }

    const isReadyForReview = video.status === 'Ready' || video.status === 'In Edit';

    async function handleAction(formData: FormData) {
        'use server';
        const action = formData.get("action");
        let updatedVideo = { ...video! };

        if (action === "approve") {
            updatedVideo.status = "Approved";
            updatedVideo.dropbox_status = "uploading"; // In reality, "shared"
            // Simulate sharing process
        } else if (action === "save") {
            updatedVideo = {
                ...updatedVideo,
                title: formData.get("title") as string,
                status: isAdmin ? (formData.get("status") as VideoStatus) : updatedVideo.status, // Only admin changes status manually usually
                objective: formData.get("objective") as string,
                description: formData.get("description") as string,
                shot_ideas: formData.get("shot_ideas") as string,
                shoot_date: formData.get("shoot_date") as string,
                edit_deadline: formData.get("edit_deadline") as string,
                publish_target_date: formData.get("publish_target_date") as string,
                // draft_link is handled in separate upload action, but we keep it here just in case
                draft_link: (formData.get("draft_link") as string) || updatedVideo.draft_link,
                final_link: formData.get("final_link") as string,
                client_comments: formData.get("client_comments") as string,
                creator_notes: formData.get("creator_notes") as string,
                platforms: (formData.get("platforms") as string).split(",").map(s => s.trim()).filter(Boolean),
            };
        } else if (action === "upload_draft") {
            updatedVideo.draft_link = formData.get("draft_link") as string;
            if (updatedVideo.status === 'Planning' || updatedVideo.status === 'Scheduled') {
                updatedVideo.status = 'Ready'; // Auto-move to review when uploaded
            }
        }

        updateVideo(updatedVideo);
        revalidatePath(`/video/${id}`);
    }

    const dbxMessage = video.status === "Approved" ? "Shared with Marketing Manager" : "Pending Share";

    return (
        <div className="max-w-5xl mx-auto space-y-6">

            {/* Workflow Banner */}
            <div className="flex flex-col md:flex-row md:items-center justify-between bg-white p-4 rounded-xl border border-gray-200 shadow-sm gap-4">
                <div className="flex items-center gap-3">
                    <h2 className="text-xl font-bold truncate max-w-md">{video.title}</h2>
                    <StatusBadge status={video.status} />
                </div>

                <div className="flex items-center gap-2">
                    {/* Approve Action (Client or Admin) */}
                    {isReadyForReview && video.status !== "Approved" && (
                        <form action={handleAction}>
                            <input type="hidden" name="action" value="approve" />
                            <Button type="submit" className="bg-green-600 hover:bg-green-700 text-white shadow-sm">
                                <CheckCircle2 className="w-4 h-4 mr-2" /> Approve & Share
                            </Button>
                        </form>
                    )}

                    {/* Upload Status */}
                    {video.status === "Approved" && (
                        <div className="flex items-center text-green-700 text-sm font-medium bg-green-50 px-3 py-1.5 rounded-full border border-green-100">
                            <Share2 className="w-4 h-4 mr-2" /> {dbxMessage}
                        </div>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Main Content (Left 2 cols) */}
                <div className="lg:col-span-2 space-y-8">

                    {/* Video Player / Upload Area */}
                    <div className="bg-gray-900 rounded-xl overflow-hidden shadow-lg border border-gray-800">
                        {video.draft_link ? (
                            <div className="aspect-video flex items-center justify-center flex-col gap-4 bg-gray-950">
                                <PlayCircle className="w-16 h-16 text-white/80 hover:text-white transition-colors cursor-pointer" />
                                <div className="text-center">
                                    <p className="text-gray-400 font-medium">Video Uploaded</p>
                                    <a href={video.draft_link} target="_blank" className="text-blue-400 hover:text-blue-300 text-sm hover:underline">
                                        Open in Dropbox Viewer
                                    </a>
                                </div>
                            </div>
                        ) : (
                            <div className="aspect-video flex flex-col items-center justify-center bg-gray-50 border-2 border-dashed border-gray-200 m-2 rounded-lg">
                                <FileVideo className="w-12 h-12 text-gray-300 mb-2" />
                                <p className="text-gray-500 font-medium">No video uploaded yet</p>
                                <p className="text-xs text-gray-400">Metadata is editable below.</p>
                            </div>
                        )}

                        {/* Admin Upload Control */}
                        {isAdmin && (
                            <div className="bg-gray-800 p-4 border-t border-gray-700">
                                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                                    <CloudUpload className="w-3 h-3" /> Admin Upload Area
                                </h4>
                                <form action={handleAction} className="flex gap-2">
                                    <input type="hidden" name="action" value="upload_draft" />
                                    <Input
                                        name="draft_link"
                                        defaultValue={video.draft_link}
                                        placeholder="Paste Dropbox/Vimeo link..."
                                        className="bg-gray-900 border-gray-700 text-gray-200 placeholder:text-gray-600 focus:border-blue-500"
                                        required
                                    />
                                    <Button type="submit" variant="secondary" className="whitespace-nowrap">
                                        {video.draft_link ? "Update Link" : "Upload Video"}
                                    </Button>
                                </form>
                            </div>
                        )}
                    </div>

                    <form action={handleAction} className="space-y-8">
                        <input type="hidden" name="action" value="save" />

                        {/* Core Info */}
                        <Card>
                            <h3 className="text-lg font-medium mb-4">Video Details</h3>
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="title">Title / Hook</Label>
                                    <Input id="title" name="title" defaultValue={video.title} required placeholder="e.g. Day in the life..." />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="status">Status</Label>
                                        <select
                                            id="status"
                                            name="status"
                                            defaultValue={video.status}
                                            disabled={!isAdmin} // Only admin changes status manually
                                            className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {['Planning', 'Scheduled', 'Filmed', 'In Edit', 'Ready', 'Approved', 'Posted', 'Archived'].map(s => (
                                                <option key={s} value={s}>{s}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="platforms">Platforms</Label>
                                        <Input id="platforms" name="platforms" defaultValue={video.platforms.join(", ")} />
                                    </div>
                                </div>
                            </div>
                        </Card>

                        {/* Concept */}
                        <Card>
                            <h3 className="text-lg font-medium mb-4">Concept & Creative</h3>
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="objective">Objective</Label>
                                    <Input id="objective" name="objective" defaultValue={video.objective} placeholder="What is the goal?" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="description">Description (Overview)</Label>
                                    <Textarea id="description" name="description" defaultValue={video.description} rows={3} placeholder="Brief description visible in grid..." />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="shot_ideas">Filming Notes / Shot List</Label>
                                    <Textarea id="shot_ideas" name="shot_ideas" defaultValue={video.shot_ideas} rows={3} placeholder="Specific shots needed..." />
                                </div>
                            </div>
                        </Card>

                        {/* Dates */}
                        <Card>
                            <h3 className="text-lg font-medium mb-4">Production Timeline</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="shoot_date">Shoot Date</Label>
                                    <Input type="date" id="shoot_date" name="shoot_date" defaultValue={video.shoot_date} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="edit_deadline">Edit Deadline</Label>
                                    <Input type="date" id="edit_deadline" name="edit_deadline" defaultValue={video.edit_deadline} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="publish_target_date">Target Publish</Label>
                                    <Input type="date" id="publish_target_date" name="publish_target_date" defaultValue={video.publish_target_date} />
                                </div>
                            </div>
                        </Card>

                        <div className="pt-4 flex justify-end">
                            <Button type="submit" size="lg">Save Changes</Button>
                        </div>
                    </form>
                </div>

                {/* Sidebar (Right col) */}
                <div className="space-y-6">
                    {/* Feedback Section */}
                    {/* Only show feedback if a video is uploaded or at least concept is being debated */}
                    <Card className="bg-blue-50/30 border-blue-100">
                        <h3 className="text-lg font-medium mb-4 text-gray-900">Feedback Loop</h3>

                        <form action={handleAction} className="space-y-4">
                            <input type="hidden" name="action" value="save" />
                            <div className="space-y-2">
                                <Label htmlFor="client_comments" className="text-blue-900">Client Comments</Label>
                                <Textarea id="client_comments" name="client_comments" defaultValue={video.client_comments} placeholder="Leave feedback here..." className="bg-white" rows={4} />
                            </div>
                            <Button type="submit" variant="secondary" className="w-full text-blue-700 bg-blue-100 hover:bg-blue-200">
                                Post Comment
                            </Button>
                        </form>

                        <div className="mt-6 pt-6 border-t border-blue-100">
                            <Label className="text-gray-500">Creator Notes</Label>
                            <p className="text-sm text-gray-600 mt-2 italic">{video.creator_notes || "No notes yet."}</p>
                        </div>
                    </Card>

                    {/* Meta Info */}
                    <Card>
                        <h3 className="text-sm font-medium mb-3 text-gray-500 uppercase tracking-wide">Video Spec</h3>
                        <dl className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <dt className="text-gray-500">Format:</dt>
                                <dd className="font-medium">9:16 Vertical</dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-gray-500">Duration:</dt>
                                <dd className="font-medium">15-60s</dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-gray-500">Revision:</dt>
                                <dd className="font-medium">{video.feedback_rounds || 0} / 2 rounds</dd>
                            </div>
                            <div className="border-t pt-2 mt-2 flex justify-between">
                                <dt className="text-gray-500">Billing:</dt>
                                <dd className={`font-medium ${video.is_extra ? 'text-yellow-600' : 'text-gray-900'}`}>{video.is_extra ? 'Extra' : 'Retainer'}</dd>
                            </div>
                        </dl>
                    </Card>
                </div>

            </div>

        </div>
    );
}
