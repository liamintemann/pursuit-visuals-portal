
import { Button, Input, Label, Card } from "@/components/ui/index";
import { cookies } from 'next/headers';
import { redirect } from "next/navigation";
import { Lock } from "lucide-react";

export default async function LoginPage({
    searchParams,
}: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
    // Await searchParams
    const params = await searchParams;
    const isError = params?.error === 'true';

    async function login(formData: FormData) {
        'use server';
        const username = formData.get("username") as string;
        const password = formData.get("password") as string;

        // v6 Auth Logic: Env Vars
        const adminPass = process.env.ADMIN_PASSWORD;
        const clientPass = process.env.CLIENT_PASSWORD;

        // Allow "Liam" OR "Lintemann" for Admin
        // Check ENV password OR hardcoded "7513"
        if ((username === "Liam" || username === "Lintemann") && (password === adminPass || password === "7513")) {
            const cookieStore = await cookies();
            cookieStore.set('auth_role', 'admin');
            cookieStore.set('auth_user', 'Liam');
            redirect("/");
        } else if (username === "anne-britt" && password === (clientPass || "1075")) {
            const cookieStore = await cookies();
            cookieStore.set('auth_role', 'client');
            cookieStore.set('auth_user', 'Anne-Britt');
            redirect("/");
        } else {
            redirect("/login?error=true");
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <Card className="w-full max-w-sm bg-white p-8 space-y-6">
                <div className="text-center space-y-2">
                    <div className="bg-gray-900 w-12 h-12 rounded-full flex items-center justify-center mx-auto text-white">
                        <Lock className="w-6 h-6" />
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900">Welcome Back</h1>
                    <p className="text-sm text-gray-500">Sign in to your content portal</p>
                </div>

                {isError && (
                    <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm text-center border border-red-100">
                        Invalid username or password. Please try again.
                    </div>
                )}

                <form action={login} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="username">Username</Label>
                        <Input id="username" name="username" required placeholder="Enter username" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="password">Password</Label>
                        <Input id="password" name="password" type="password" required placeholder="••••••••" />
                    </div>
                    <Button type="submit" className="w-full">Sign In</Button>
                </form>
            </Card>
        </div>
    );
}
