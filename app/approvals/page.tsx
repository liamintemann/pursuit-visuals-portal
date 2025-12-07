
import { getData, updateVideo } from "@/lib/storage";
import { uploadVideoToDropbox } from "@/lib/dropbox";
import { getCurrentRole } from "@/lib/auth";
import { Card, Button, StatusBadge } from "@/components/ui/index";
import { revalidatePath } from "next/cache";
import { CheckCircle2, CloudUpload, Clock, AlertCircle } from "lucide-react";
import { redirect } from "next/navigation";

export default async function ApprovalsPage() {
    const { videos, pricing } = getData();
    const role = await getCurrentRole();

    // Only Admin or possibly Client needs to see this?
    // User request: "approval page where finished projects are waiting for her approval, once done they will be uploaded to drop box"
    // Wait, "waiting for HER approval" implies "Anne" (Client).
    // So CLIENT sees this page, hits "Approve", then it uploads.
    // Let's make it accessible to Client.

    const pendingApproval = videos.filter(v => v.status === 'Ready');
    const approvedVideos = videos.filter(v => v.status === 'Approved');

    async function approveAndUpload(formData: FormData) {
        'use server';
        const videoId = formData.get('videoId') as string;
        const video = videos.find(v => v.id === videoId);

        if (video) {
            // 1. Mark as Approved immediately (optimistic)
            // In a real app we might show a spinner. Server Actions block until return, so the page will reload after upload is "done".
            // Since our mock has a 2s delay, the user will feel the "processing".

            const result = await uploadVideoToDropbox(video.title);

            if (result.success) {
                updateVideo({
                    ...video,
                    status: 'Approved',
                    dropbox_status: 'uploaded'
                });

                // SMS Notification Mock
                const smsBody = `
[SMS to 9707087468]
From: Anne Portal
Message: APPROVED: "${video.title}"
Desc: ${video.description || 'No description'}
Link: ${video.final_link || video.draft_link || 'No link attached'}
                `.trim();
                console.log(smsBody);

            } else {
                // Handle error state? For v1 just don't update status so they can try again.
                // console.error(result.error);
            }
            revalidatePath('/approvals');
            revalidatePath('/plan');
        }
    }

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-2xl font-bold tracking-tight">Approvals Center</h2>
                <p className="text-gray-500">Review final edits and approve for upload.</p>
            </div>

            {/* Pending Section */}
            <section className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2 text-amber-700">
                    <Clock className="w-5 h-5" />
                    Waiting for Review
                </h3>

                {pendingApproval.length === 0 ? (
                    <div className="p-8 text-center border-2 border-dashed border-gray-200 rounded-xl text-gray-400 bg-gray-50">
                        No videos pending approval. Good job!
                    </div>
                ) : (
                    pendingApproval.map(video => (
                        <Card key={video.id} className="border border-amber-200 bg-amber-50/30">
                            <div className="flex flex-col md:flex-row justify-between gap-4">
                                <div>
                                    <div className="flex items-center gap-2 mb-2">
                                        <StatusBadge status={video.status} />
                                        <span className="text-xs text-gray-500 font-mono">ID: {video.id.slice(-4)}</span>
                                    </div>
                                    <h4 className="text-xl font-bold text-gray-900">{video.title}</h4>
                                    <p className="text-gray-600 mt-1 max-w-2xl">{video.description}</p>
                                    {video.final_link && (
                                        <div className="mt-3">
                                            <a href={video.final_link} target="_blank" className="text-blue-600 hover:underline text-sm font-medium">
                                                Review Final Draft &rarr;
                                            </a>
                                        </div>
                                    )}
                                </div>

                                <div className="flex flex-col items-end justify-center min-w-[200px]">
                                    {pricing.subscription_status === 'active' ? (
                                        <>
                                            <form action={approveAndUpload} className="w-full">
                                                <input type="hidden" name="videoId" value={video.id} />
                                                <Button className="w-full bg-green-600 hover:bg-green-700 gap-2 shadow-sm text-lg h-12">
                                                    <CheckCircle2 className="w-5 h-5" />
                                                    Approve & Share
                                                </Button>
                                            </form>
                                            <p className="text-xs text-center text-gray-400 mt-2">
                                                <CloudUpload className="w-3 h-3 inline mr-1" />
                                                Auto-share to Marketing Manager
                                            </p>
                                        </>
                                    ) : (
                                        <div className="w-full">
                                            <a href="/billing">
                                                <Button variant="outline" className="w-full gap-2 border-amber-300 text-amber-700 hover:bg-amber-50 h-12">
                                                    <AlertCircle className="w-5 h-5" />
                                                    Subscription Required
                                                </Button>
                                            </a>
                                            <p className="text-xs text-center text-amber-600 mt-2">
                                                Activate plan to approve content
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </Card>
                    ))
                )}
            </section>

            {/* History Section */}
            {
                approvedVideos.length > 0 && (
                    <section className="space-y-4 pt-8 border-t border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-500">Recently Approved</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {approvedVideos.map(video => (
                                <div key={video.id} className="p-4 bg-gray-50 rounded-lg border border-gray-200 flex items-center justify-between opacity-75 hover:opacity-100 transition-opacity">
                                    <div>
                                        <h5 className="font-medium text-gray-800">{video.title}</h5>
                                        <div className="flex items-center gap-2 text-xs text-green-600 mt-1">
                                            <CheckCircle2 className="w-3 h-3" />
                                            Uploaded to Dropbox
                                        </div>
                                    </div>
                                    <StatusBadge status={video.status} />
                                </div>
                            ))}
                        </div>
                    </section>
                )
            }
        </div >
    );
}
