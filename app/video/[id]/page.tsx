
import { getData, updateVideo, addFile, VideoItem, VideoStatus } from "@/lib/storage";
import { getCurrentRole } from "@/lib/auth";
import { Card, Input, Label, Textarea, Button, StatusBadge } from "@/components/ui/index";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { CheckCircle2, CloudUpload, PlayCircle, RefreshCw, Upload, FileVideo, Share2, Save } from "lucide-react";

export const dynamic = 'force-dynamic';

export default async function VideoDetail({ params }: { params: Promise<{ id: string }> }) {
    const { videos } = getData();
    const role = await getCurrentRole();
    const isAdmin = role === 'admin';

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

    const isReadyForReview = video.status === 'Ready' || video.status === 'Editing';

    async function handleAction(formData: FormData) {
        'use server';
        const action = formData.get("action");
        let updatedVideo = { ...video! };

        if (action === "approve") {
            updatedVideo.status = "Approved";
            updatedVideo.dropbox_status = "uploading"; // In reality, "shared"

            // SMS Notification Mock
            const smsBody = `
[SMS to 9707087468]
From: Anne Portal
Message: APPROVED: "${updatedVideo.title}"
Desc: ${updatedVideo.description || 'No description'}
Link: ${updatedVideo.final_link || updatedVideo.draft_link || 'No link attached'}
            `.trim();
            console.log(smsBody);
        } else if (action === "save") {
            const platformStr = formData.get("platforms") as string;

            if (isAdmin) {
                // Admin: Update All Fields
                const newCreatorNote = formData.get("creator_notes") as string;
                if (newCreatorNote) {
                    // Append to unified thread in creator_notes
                    updatedVideo.creator_notes = updatedVideo.creator_notes
                        ? updatedVideo.creator_notes + '\n---\ncreator:' + newCreatorNote
                        : 'creator:' + newCreatorNote;
                }
                updatedVideo = {
                    ...updatedVideo,
                    title: (formData.get("title") as string) || updatedVideo.title,
                    status: (formData.get("status") as VideoStatus) || updatedVideo.status,
                    objective: (formData.get("objective") as string) || updatedVideo.objective,
                    description: (formData.get("description") as string) || updatedVideo.description,
                    shot_ideas: (formData.get("shot_ideas") as string) || updatedVideo.shot_ideas,
                    shoot_date: (formData.get("shoot_date") as string) || updatedVideo.shoot_date,
                    edit_deadline: (formData.get("edit_deadline") as string) || updatedVideo.edit_deadline,
                    publish_target_date: (formData.get("publish_target_date") as string) || updatedVideo.publish_target_date,
                    draft_link: (formData.get("draft_link") as string) || updatedVideo.draft_link,
                    final_link: (formData.get("final_link") as string) || updatedVideo.final_link,
                    feedback_rounds: parseInt(formData.get("feedback_rounds") as string) || updatedVideo.feedback_rounds || 0,
                    platforms: platformStr ? platformStr.split(",").map(s => s.trim()).filter(Boolean) : updatedVideo.platforms,
                };
            } else {
                // Client: Update Only Dates & Comments
                const newClientComment = formData.get("client_comments") as string;
                if (newClientComment) {
                    // Append to unified thread in creator_notes
                    updatedVideo.creator_notes = updatedVideo.creator_notes
                        ? updatedVideo.creator_notes + '\n---\nclient:' + newClientComment
                        : 'client:' + newClientComment;
                }
                updatedVideo = {
                    ...updatedVideo,
                    shoot_date: (formData.get("shoot_date") as string) || updatedVideo.shoot_date,
                    edit_deadline: (formData.get("edit_deadline") as string) || updatedVideo.edit_deadline,
                    publish_target_date: (formData.get("publish_target_date") as string) || updatedVideo.publish_target_date,
                };
            }

        } else if (action === "upload_draft") {
            const link = formData.get("draft_link") as string;
            updatedVideo.draft_link = link;
            if (updatedVideo.status === 'Planning' || updatedVideo.status === 'Scheduled') {
                updatedVideo.status = 'Ready';
            }

            // Sync to Files
            if (link) {
                addFile({
                    id: `file-${crypto.randomUUID()}`,
                    name: updatedVideo.title || "Untitled Video Upload",
                    type: 'file',
                    date: new Date().toISOString().split('T')[0],
                    link: link,
                    description: "Auto-synced from Content Plan",
                    video_id: updatedVideo.id
                });
            }
        } else if (action === "clear_conversation") {
            // Admin only: clear conversation
            updatedVideo.creator_notes = undefined;
            updatedVideo.client_comments = undefined;
        }

        updateVideo(updatedVideo);
        revalidatePath(`/video/${id}`);
        revalidatePath('/plan'); // Sync changes to main plan grid
        revalidatePath('/files'); // Sync files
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
                    {/* Admin: Save Changes */}
                    {isAdmin && (
                        <Button type="submit" form="main-form" className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm">
                            <Save className="w-4 h-4 mr-2" /> Save Changes
                        </Button>
                    )}

                    {/* Client: Approve Action */}
                    {!isAdmin && isReadyForReview && video.status !== "Approved" && (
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
                    {(() => {
                        const getStreamUrl = (url: string) => {
                            if (!url) return null;
                            if (url.includes("dropbox.com")) {
                                return url.replace("www.dropbox.com", "dl.dropboxusercontent.com").replace("?dl=0", "");
                            }
                            return url;
                        };
                        const streamUrl = getStreamUrl(video.draft_link || "");

                        if (video.draft_link) {
                            return (
                                <div className="aspect-video flex items-center justify-center flex-col bg-black relative group rounded-xl overflow-hidden shadow-lg border border-gray-800">
                                    {streamUrl ? (
                                        <video
                                            controls
                                            className="w-full h-full object-contain"
                                            src={streamUrl}
                                        >
                                            Your browser does not support the video tag.
                                        </video>
                                    ) : (
                                        <div className="text-center p-8">
                                            <PlayCircle className="w-16 h-16 text-white/50 mx-auto mb-2" />
                                            <p className="text-gray-400">Video link attached, but no preview available.</p>
                                        </div>
                                    )}

                                    <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <a href={video.draft_link} target="_blank" className="bg-black/50 hover:bg-black/70 text-white px-3 py-1 rounded text-xs backdrop-blur-sm flex items-center gap-1">
                                            <Share2 className="w-3 h-3" /> Open in Dropbox
                                        </a>
                                    </div>
                                </div>
                            );
                        } else {
                            return (
                                <div className="aspect-video flex flex-col items-center justify-center bg-gray-50 border-2 border-dashed border-gray-200 m-2 rounded-lg">
                                    <FileVideo className="w-12 h-12 text-gray-300 mb-2" />
                                    <p className="text-gray-500 font-medium">No video uploaded yet</p>
                                    <p className="text-xs text-gray-400">Metadata is editable below.</p>
                                </div>
                            );
                        }
                    })()}

                    {/* Admin Upload Control */}
                    {isAdmin && (
                        <div className="bg-gray-800 p-4 border-t border-gray-700 rounded-b-xl -mt-8 pt-6 relative z-10">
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

                    <form action={handleAction} className="space-y-8" id="main-form">
                        <input type="hidden" name="action" value="save" />

                        <Card>
                            <h3 className="text-lg font-medium mb-4">Video Details</h3>
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="title">Title / Hook</Label>
                                    <Input id="title" name="title" defaultValue={video.title} required disabled={!isAdmin} placeholder="e.g. Day in the life..." />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="status">Status</Label>
                                        <select
                                            id="status"
                                            name="status"
                                            defaultValue={video.status}
                                            disabled={!isAdmin}
                                            className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {['Planning', 'Scheduled', 'Filmed', 'Editing', 'Ready', 'Approved', 'Pending', 'Archived'].map(s => (
                                                <option key={s} value={s}>{s}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="platforms">Platforms</Label>
                                        <Input id="platforms" name="platforms" defaultValue={video.platforms.join(", ")} disabled={!isAdmin} />
                                    </div>
                                </div>
                            </div>
                        </Card>

                        <Card>
                            <h3 className="text-lg font-medium mb-4">Concept & Creative</h3>
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="objective">Objective</Label>
                                    <Input id="objective" name="objective" defaultValue={video.objective} disabled={!isAdmin} placeholder="What is the goal?" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="description">Description (Overview)</Label>
                                    <Textarea id="description" name="description" defaultValue={video.description} rows={3} disabled={!isAdmin} placeholder="Brief description visible in grid..." />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="shot_ideas">Filming Notes / Shot List</Label>
                                    <Textarea id="shot_ideas" name="shot_ideas" defaultValue={video.shot_ideas} rows={3} disabled={!isAdmin} placeholder="Specific shots needed..." />
                                </div>
                            </div>
                        </Card>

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

                    </form>
                </div>

                <div className="space-y-6">
                    <Card className="bg-blue-50/30 border-blue-100">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-medium text-gray-900">Feedback & Revisions</h3>
                            <div className="flex items-center gap-2">
                                <span className={`text-xs font-medium px-2 py-1 rounded-full ${(video.feedback_rounds || 0) >= 2 ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
                                    {video.feedback_rounds || 0} / 2 rounds
                                </span>
                                {isAdmin && (video.creator_notes || video.client_comments) && (
                                    <form action={handleAction}>
                                        <input type="hidden" name="action" value="clear_conversation" />
                                        <Button type="submit" variant="outline" size="sm" className="text-xs text-red-600 hover:text-red-700 hover:bg-red-50">
                                            Clear
                                        </Button>
                                    </form>
                                )}
                            </div>
                        </div>

                        {/* Message Thread */}
                        <div className="space-y-3 mb-4 max-h-96 overflow-y-auto">
                            {(() => {
                                // Parse unified conversation thread from creator_notes
                                const parseMessages = (text: string | undefined) => {
                                    if (!text) return [];
                                    return text.split('\n---\n').filter(Boolean).map(msg => {
                                        const trimmed = msg.trim();
                                        if (trimmed.startsWith('creator:')) {
                                            return { sender: 'creator', text: trimmed.substring(8).trim() };
                                        } else if (trimmed.startsWith('client:')) {
                                            return { sender: 'client', text: trimmed.substring(7).trim() };
                                        }
                                        // Legacy format without prefix - assume creator
                                        return { sender: 'creator', text: trimmed };
                                    });
                                };

                                // Also check client_comments for legacy messages
                                const parseClientLegacy = (text: string | undefined) => {
                                    if (!text) return [];
                                    return text.split('\n---\n').filter(Boolean).map(msg => {
                                        const trimmed = msg.trim();
                                        if (trimmed.startsWith('client:')) {
                                            return { sender: 'client', text: trimmed.substring(7).trim() };
                                        }
                                        // Legacy client message
                                        return { sender: 'client', text: trimmed };
                                    });
                                };

                                // Get all messages from unified thread
                                let allMessages = parseMessages(video.creator_notes);

                                // For backward compatibility, also append any legacy client messages
                                const legacyClientMsgs = parseClientLegacy(video.client_comments);
                                // Only add legacy client messages that aren't already in the unified thread
                                if (legacyClientMsgs.length > 0 && !video.creator_notes?.includes('client:')) {
                                    allMessages = [...allMessages, ...legacyClientMsgs];
                                }

                                if (allMessages.length === 0) {
                                    return (
                                        <div className="text-center py-8 text-gray-400 text-sm italic">
                                            No messages yet. Start the conversation!
                                        </div>
                                    );
                                }

                                return allMessages.map((msg, i) => {
                                    if (msg.sender === 'creator') {
                                        return (
                                            <div key={i} className="flex gap-3">
                                                <div className="flex-shrink-0 w-8 h-8 bg-gray-700 text-white rounded-full flex items-center justify-center text-xs font-bold">
                                                    L
                                                </div>
                                                <div className="flex-1">
                                                    <div className="mb-1">
                                                        <span className="text-sm font-medium text-gray-900">Liam</span>
                                                    </div>
                                                    <div className="bg-white p-3 rounded-lg border border-gray-200 text-sm text-gray-800 whitespace-pre-wrap">
                                                        {msg.text}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    } else {
                                        return (
                                            <div key={i} className="flex gap-3 flex-row-reverse">
                                                <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                                                    AB
                                                </div>
                                                <div className="flex-1 text-right">
                                                    <div className="mb-1">
                                                        <span className="text-sm font-medium text-gray-900">Anne-Britt</span>
                                                    </div>
                                                    <div className="bg-blue-600 text-white p-3 rounded-lg text-sm inline-block max-w-[80%] text-left whitespace-pre-wrap">
                                                        {msg.text}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    }
                                });
                            })()}
                        </div>

                        {/* Input Form */}
                        <form action={handleAction} className="space-y-3 border-t border-blue-100 pt-4">
                            <input type="hidden" name="action" value="save" />

                            {isAdmin ? (
                                <>
                                    <div className="space-y-2">
                                        <Label htmlFor="creator_notes" className="text-gray-900">Your Response</Label>
                                        <Textarea
                                            id="creator_notes"
                                            name="creator_notes"
                                            placeholder="Type your message to the client..."
                                            className="bg-white"
                                            rows={3}
                                        />
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="flex items-center gap-2">
                                            <Label htmlFor="feedback_rounds" className="text-xs text-gray-600">Revision Round:</Label>
                                            <select
                                                id="feedback_rounds"
                                                name="feedback_rounds"
                                                defaultValue={video.feedback_rounds || 0}
                                                className="h-8 px-2 rounded-md border border-gray-300 text-sm"
                                            >
                                                <option value="0">0</option>
                                                <option value="1">1</option>
                                                <option value="2">2</option>
                                            </select>
                                        </div>
                                        <Button type="submit" variant="secondary" className="ml-auto text-blue-700 bg-blue-100 hover:bg-blue-200">
                                            Send Message
                                        </Button>
                                    </div>
                                </>
                            ) : (
                                <>
                                    {(video.feedback_rounds || 0) >= 2 ? (
                                        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                                            <p className="text-sm font-medium text-red-800">Revision limit reached (2/2)</p>
                                            <p className="text-xs text-red-600 mt-1">Please contact your creator for additional changes.</p>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="space-y-2">
                                                <Label htmlFor="client_comments" className="text-blue-900">Your Feedback</Label>
                                                <Textarea
                                                    id="client_comments"
                                                    name="client_comments"
                                                    placeholder="Share your thoughts or request changes..."
                                                    className="bg-white"
                                                    rows={3}
                                                />
                                            </div>
                                            <Button type="submit" variant="secondary" className="w-full text-blue-700 bg-blue-100 hover:bg-blue-200">
                                                Send Feedback
                                            </Button>
                                        </>
                                    )}
                                </>
                            )}
                        </form>
                    </Card>

                    <Card>
                        <h3 className="text-sm font-medium mb-3 text-gray-500 uppercase tracking-wide">Video Spec</h3>
                        <dl className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <dt className="text-gray-500">Format:</dt>
                                <dd className="font-medium">
                                    {(() => {
                                        const link = video.draft_link || video.final_link || '';
                                        if (link.toLowerCase().includes('_16-9') || link.toLowerCase().includes('16x9')) return '16:9 Landscape';
                                        if (link.toLowerCase().includes('_1-1') || link.toLowerCase().includes('1x1')) return '1:1 Square';
                                        return '9:16 Vertical';
                                    })()}
                                </dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-gray-500">Duration:</dt>
                                <dd className="font-medium">
                                    {(() => {
                                        const link = video.draft_link || video.final_link || '';
                                        const match = link.match(/_(\d+)s/i);
                                        return match ? `${match[1]}s` : '15-60s';
                                    })()}
                                </dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-gray-500">Type:</dt>
                                <dd className="font-medium">
                                    {(() => {
                                        const link = video.draft_link || video.final_link || '';
                                        if (!link) return 'Not uploaded';
                                        if (link.includes('dropbox.com')) return 'Dropbox';
                                        if (link.includes('vimeo.com')) return 'Vimeo';
                                        if (link.match(/\.(mp4|mov)$/i)) return 'Direct';
                                        return 'Video Link';
                                    })()}
                                </dd>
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
