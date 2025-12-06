
import Stripe from 'stripe';

// Initialize Stripe with secret key from env
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_mock_key', {
    typescript: true
});

export interface PaymentIntent {
    id: string;
    amount: number;
    status: 'succeeded' | 'pending';
    description: string;
    date: string;
}

export async function createSubscription(): Promise<{ success: boolean; url?: string; error?: string }> {
    if (!process.env.STRIPE_SECRET_KEY) {
        console.warn("No STRIPE_SECRET_KEY found. Simulating success url.");
        // Simulate a success redirect loop for local dev without keys
        // In reality this would just reload the page or show an error
        return { success: false, error: "Stripe keys missing" };
    }

    try {
        const session = await stripe.checkout.sessions.create({
            mode: 'subscription',
            payment_method_types: ['card'],
            line_items: [
                {
                    price_data: {
                        currency: 'usd',
                        product_data: {
                            name: 'Monthly Content Retainer',
                            description: '4 Videos + Strategy Call',
                        },
                        unit_amount: 120000, // $1200.00
                        recurring: {
                            interval: 'month',
                        },
                    },
                    quantity: 1,
                },
            ],
            success_url: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/billing?success=true&session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/billing?canceled=true`,
        });

        return { success: true, url: session.url || '' };
    } catch (error: any) {
        console.error('Error creating checkout session:', error);
        return { success: false, error: error.message };
    }
}

export async function chargeOneTime(amount: number, description: string): Promise<{ success: boolean; payment: PaymentIntent }> {
    if (!process.env.STRIPE_SECRET_KEY) {
        console.warn("No STRIPE_SECRET_KEY found. Simulating success.");
        await new Promise(resolve => setTimeout(resolve, 2000));
        return {
            success: true,
            payment: {
                id: `pi_mock_${Date.now()}`,
                amount,
                status: 'succeeded',
                description,
                date: new Date().toISOString()
            }
        };
    }

    // Real Stripe PaymentIntent creation
    try {
        const paymentIntent = await stripe.paymentIntents.create({
            amount: amount * 100, // cents
            currency: 'usd',
            description,
            automatic_payment_methods: {
                enabled: true,
            },
        });

        return {
            success: true,
            payment: {
                id: paymentIntent.id,
                amount,
                status: 'pending', // It will be pending until confirmed on client
                description,
                date: new Date().toISOString()
            }
        };
    } catch (error) {
        console.error("Stripe Error:", error);
        throw error;
    }
}
