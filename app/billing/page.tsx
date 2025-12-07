import { getData, updatePricing } from "@/lib/storage";
import { getCurrentRole } from "@/lib/auth";
import { Card, Button, StatusBadge } from "@/components/ui/index";
import { createSubscription, chargeOneTime } from "@/lib/stripe";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { CreditCard, Check, Zap, DollarSign, Lock } from "lucide-react";

export const dynamic = 'force-dynamic';

export default async function BillingPage({
    searchParams,
}: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
    const { client, monthPlan, pricing, videos } = getData();
    const role = await getCurrentRole();
    const extraVideos = videos.filter(v => v.is_extra && v.status !== 'Archived');

    // Await searchParams
    const params = await searchParams;

    // Handle success return from Stripe
    if (params?.success === 'true' && pricing.subscription_status !== 'active') {
        updatePricing({
            ...pricing,
            subscription_status: 'active'
        });
        // We might want to re-fetch data or just let the redirect/render handle it
        pricing.subscription_status = 'active'; // Optimistic update for this render
    }

    // Calculate costs
    const retainerCost = pricing.retainer_base;
    const extraCost = extraVideos.length * pricing.extra_video_rate;
    const totalDue = retainerCost + extraCost;
    const isSubscribed = pricing.subscription_status === 'active';

    async function handleSubscribe() {
        'use server';
        const result = await createSubscription();
        if (result.success && result.url) {
            redirect(result.url);
        }
    }

    async function handlePayExtras(formData: FormData) {
        'use server';
        if (extraCost <= 0) return; // Guard against $0 charges

        await chargeOneTime(extraCost, `Extra Videos for ${monthPlan.label}`);
        revalidatePath('/billing');
    }

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div>
                <h2 className="text-2xl font-bold tracking-tight">Billing & Payments</h2>
                <p className="text-gray-500">Current billing period overview.</p>
            </div>

            {/* Consolidated Total Card */}
            <Card className="bg-gray-900 text-white p-8 border-none shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-32 bg-blue-500/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
                <div className="relative z-10">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <p className="text-blue-200 font-medium mb-1">Total for {monthPlan.label}</p>
                            <h3 className="text-5xl font-bold tracking-tight">${totalDue.toLocaleString()}</h3>
                        </div>
                        <div className="text-right">
                            {isSubscribed ? (
                                <>
                                    <div className="bg-green-600 text-xs font-bold px-3 py-1 rounded-full inline-block">
                                        ACTIVE
                                    </div>
                                    <p className="text-xs text-gray-400 mt-2">Next: End of Month</p>
                                </>
                            ) : (
                                <div className="bg-amber-600 text-xs font-bold px-3 py-1 rounded-full inline-block">
                                    ACTION REQUIRED
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="border-t border-gray-800 pt-6 space-y-4">
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-300 flex items-center gap-2">
                                <Zap className="w-4 h-4 text-blue-400" /> Monthly Retainer
                            </span>
                            <span className="font-mono">${retainerCost.toLocaleString()}</span>
                        </div>
                        {extraVideos.map(v => (
                            <div key={v.id} className="flex justify-between items-center text-sm">
                                <span className="text-gray-300 flex items-center gap-2">
                                    <DollarSign className="w-4 h-4 text-amber-400" /> Extra: {v.title}
                                </span>
                                <span className="font-mono">${pricing.extra_video_rate}</span>
                            </div>
                        ))}
                    </div>

                    <div className="mt-8 pt-6 border-t border-gray-800 flex justify-end gap-4">
                        {!isSubscribed ? (
                            <form action={handleSubscribe}>
                                <Button className="bg-blue-600 hover:bg-blue-700 text-white font-bold border-none h-12 px-6">
                                    Activate Subscription (${retainerCost}/mo)
                                </Button>
                            </form>
                        ) : (
                            <form action={handlePayExtras}>
                                <Button
                                    disabled={extraCost <= 0}
                                    className={`font - bold border - none h - 12 px - 6 ${extraCost > 0 ? 'bg-white text-black hover:bg-gray-100' : 'bg-gray-800 text-gray-500'} `}
                                >
                                    {extraCost > 0 ? `Pay Extras($${extraCost})` : "All Paid"}
                                </Button>
                            </form>
                        )}
                    </div>
                </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 opacity-75 grayscale-[0.5] pointer-events-none">
                {/* Previous individual cards kept as reference or disabled details */}
                <Card className="border-2 border-gray-100">
                    <div className="mb-4">
                        <h3 className="text-lg font-bold">Plan Details</h3>
                        <p className="text-gray-500 text-sm">Base package includes:</p>
                    </div>
                    <ul className="space-y-3">
                        <li className="flex items-center text-sm text-gray-600">
                            <Check className="w-4 h-4 text-green-500 mr-2" /> 4 Vertical Videos
                        </li>
                        <li className="flex items-center text-sm text-gray-600">
                            <Check className="w-4 h-4 text-green-500 mr-2" /> Monthly Strategy Call
                        </li>
                        <li className="flex items-center text-sm text-gray-600">
                            <Check className="w-4 h-4 text-green-500 mr-2" /> 2 Rounds of Revisions
                        </li>
                    </ul>
                </Card>
            </div>
        </div>
    );
}

