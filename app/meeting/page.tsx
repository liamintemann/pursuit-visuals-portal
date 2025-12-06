
import { getData, updateMeeting, Meeting } from "@/lib/storage";
import { getCurrentRole } from "@/lib/auth";
import { Input, Label, Textarea, Button, Card } from "@/components/ui/index";
import { revalidatePath } from "next/cache";
import { Calendar, Phone, ArrowUpRight } from "lucide-react";

export const dynamic = 'force-dynamic';

export default async function MeetingPage() {
    const { meeting, monthPlan } = getData();
    const role = await getCurrentRole();
    const isAdmin = role === 'admin';

    async function saveMeeting(formData: FormData) {
        'use server';

        // Admins update Notes, Clients update Request
        const updatedMeeting: Meeting = {
            ...meeting,
            // If isAdmin, allow editing notes. If client, keep existing.
            agenda: isAdmin ? formData.get("agenda") as string : meeting.agenda,
            summary: isAdmin ? formData.get("summary") as string : meeting.summary,
            action_items: isAdmin ? formData.get("action_items") as string : meeting.action_items,

            // Strategy Request is editable by Client (and Admin if needed)
            strategy_request_text: formData.get("strategy_request_text") as string
        };

        updateMeeting(updatedMeeting);
        revalidatePath('/meeting');
    }

    return (
        <div className="max-w-3xl mx-auto space-y-8">
            <div>
                <h2 className="text-2xl font-bold tracking-tight">Strategy Session</h2>
                <p className="text-gray-500 mt-1">Monthly planning and review call.</p>
            </div>

            {/* Scheduling / Call Action */}
            <Card className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white border-0 flex items-center justify-between shadow-lg">
                <div className="flex items-center gap-4">
                    <div className="bg-white/20 p-3 rounded-full backdrop-blur-sm">
                        <Phone className="h-6 w-6 text-white" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-lg">Schedule Strategy Call</h3>
                        <p className="text-blue-100 text-sm flex items-center gap-2">
                            Call to create a more detailed plan.
                        </p>
                    </div>
                </div>
                <a href="tel:9707087468" className="bg-white text-blue-700 hover:bg-blue-50 px-4 py-2 rounded-lg font-medium text-sm flex items-center transition-colors">
                    <Phone className="w-4 h-4 mr-2" />
                    970-708-7468
                </a>
            </Card>

            <form action={saveMeeting} className="space-y-8">

                {/* Client Request Section */}
                <div className={`p-6 rounded-xl border ${isAdmin ? 'bg-yellow-50 border-yellow-200' : 'bg-white border-gray-200 shadow-sm'}`}>
                    <div className="flex items-center gap-2 mb-3">
                        <Label htmlFor="strategy_request_text" className="text-lg font-semibold text-gray-900 mb-0">Monthly Request</Label>
                        {isAdmin && <span className="bg-yellow-200 text-yellow-800 text-[10px] font-bold px-2 py-0.5 rounded uppercase">Values Client Input</span>}
                    </div>
                    <p className="text-sm text-gray-500 mb-4">What main topics or events do you want to cover this month?</p>
                    <Textarea
                        id="strategy_request_text"
                        name="strategy_request_text"
                        defaultValue={meeting.strategy_request_text}
                        placeholder="e.g., Launching new product, Holiday promo..."
                        rows={4}
                        className="bg-white"
                    />
                    <div className="mt-3 flex justify-end">
                        <Button type="submit" size="sm">Save Request</Button>
                    </div>
                </div>

            </form>
        </div>
    );
}
