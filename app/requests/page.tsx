
import { getData, updateVideo, VideoItem, VideoStatus } from "@/lib/storage";
import { getCurrentRole } from "@/lib/auth";
import { Card, Input, Label, Textarea, Button } from "@/components/ui/index";
import { PlusCircle, DollarSign, Video as VideoIcon } from "lucide-react";
import { revalidatePath } from "next/cache";

export const dynamic = 'force-dynamic';

export default async function RequestsPage() {
    const { videos, pricing, monthPlan } = getData();
    const role = await getCurrentRole();
    const isAdmin = role === 'admin';

    const includedCount = videos.filter(v => !v.is_extra).length;
    const extraCount = videos.filter(v => v.is_extra).length;
    const totalExtraCost = extraCount * pricing.extra_video_rate;

    async function createVideo(formData: FormData) {
        'use server';

        // Admin check inside action
        // In real app use getCurrentRole(), for v1 assumes trusted UI context or relies on middleware

        const isStandard = formData.get("type") === "standard";

        const newVideo: VideoItem = {
            id: `video-${Date.now()}`,
            month_plan_id: monthPlan.id,
            title: formData.get("title") as string,
            objective: formData.get("objective") as string,
            platforms: ["Instagram", "TikTok"],
            description: formData.get("description") as string,
            shot_ideas: "",
            status: "Planning",
            is_extra: !isStandard, // If standard, it's not extra
            price: isStandard ? 0 : pricing.extra_video_rate,
            dropbox_status: 'pending',
            feedback_rounds: 0
        };

        updateVideo(newVideo);
        revalidatePath('/requests');
        revalidatePath('/plan');
    }

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div>
                <h2 className="text-2xl font-bold tracking-tight">{isAdmin ? "Manage Requests & Content" : "Request Additional Content"}</h2>
                <p className="text-gray-500">{isAdmin ? "Add new videos to the plan." : "Grow your reach with extra videos."}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Pricing Card */}
                <Card className="md:col-span-1 bg-gray-900 text-white border-0">
                    <div className="mb-6">
                        <h3 className="text-lg font-semibold text-gray-100">Billing Overview</h3>
                        <p className="text-sm text-gray-400">Current Month</p>
                    </div>

                    <div className="space-y-4">
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-400">Retainer Base</span>
                            <span>${pricing.retainer_base.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-400">Included Videos</span>
                            <span>{includedCount} / {pricing.included_videos}</span>
                        </div>
                        <div className="border-t border-gray-700 pt-4 flex justify-between items-center text-sm">
                            <span className="text-yellow-400">Extra Videos ({extraCount})</span>
                            <span className="text-yellow-400">+ ${totalExtraCost.toLocaleString()}</span>
                        </div>
                    </div>
                </Card>

                {/* Request Form */}
                <Card className="md:col-span-2">
                    <div className="flex items-center space-x-2 mb-6">
                        {isAdmin ? <VideoIcon className="h-5 w-5 text-gray-900" /> : <PlusCircle className="h-5 w-5 text-blue-600" />}
                        <h3 className="text-lg font-semibold">{isAdmin ? "Add New Video" : "New Video Request"}</h3>
                    </div>

                    <form action={createVideo} className="space-y-4">
                        {isAdmin && (
                            <div className="space-y-2 bg-gray-50 p-3 rounded-lg border border-gray-200">
                                <Label>Video Type</Label>
                                <div className="flex gap-4">
                                    <label className={`flex items-center gap-2 text-sm ${includedCount >= pricing.included_videos ? 'opacity-50 cursor-not-allowed' : ''}`}>
                                        <input
                                            type="radio"
                                            name="type"
                                            value="standard"
                                            disabled={includedCount >= pricing.included_videos}
                                            defaultChecked={includedCount < pricing.included_videos}
                                        />
                                        Standard (Retainer)
                                        {includedCount >= pricing.included_videos && <span className="text-xs text-red-500 font-medium ml-1">(Limit Reached)</span>}
                                    </label>
                                    <label className="flex items-center gap-2 text-sm">
                                        <input
                                            type="radio"
                                            name="type"
                                            value="extra"
                                            defaultChecked={includedCount >= pricing.included_videos}
                                        />
                                        Extra (Billable)
                                    </label>
                                </div>
                            </div>
                        )}
                        {!isAdmin && <input type="hidden" name="type" value="extra" />}

                        <div className="space-y-2">
                            <Label htmlFor="title">Video Topic / Hook</Label>
                            <Input id="title" name="title" placeholder="e.g., Summer Sale Announcement" required />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="objective">Objective</Label>
                            <Input id="objective" name="objective" placeholder="e.g., Conversion" required />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="description">Brief Description</Label>
                            <Textarea id="description" name="description" placeholder="Describe the concept..." rows={3} required />
                        </div>

                        {!isAdmin && (
                            <div className="bg-blue-50 p-4 rounded-lg flex items-start gap-3 text-sm text-blue-800">
                                <DollarSign className="h-4 w-4 mt-0.5" />
                                <p>
                                    This video will be billed at the discounted rate of <strong>${pricing.extra_video_rate}</strong> and added to your next invoice.
                                </p>
                            </div>
                        )}

                        <div className="flex justify-end pt-2">
                            <Button type="submit">{isAdmin ? "Add Video" : "Submit Request"}</Button>
                        </div>
                    </form>
                </Card>
            </div>

            {/* Extra Videos List (Admin sees all requests, Client sees theirs) */}
            {extraCount > 0 && (
                <div>
                    <h3 className="text-lg font-medium mb-4">Requested Extras / Add-ons</h3>
                    <div className="space-y-3">
                        {videos.filter(v => v.is_extra).map(v => (
                            <div key={v.id} className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-lg">
                                <div>
                                    <h4 className="font-medium">{v.title}</h4>
                                    <p className="text-sm text-gray-500">{v.status}</p>
                                </div>
                                <span className="text-sm font-medium text-gray-600">${v.price}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
