import Link from "next/link";
import { Button } from "@/components/ui/index";
import { FileQuestion } from "lucide-react";

export default function NotFound() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
            <div className="text-center space-y-6 max-w-md">
                <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto text-gray-400">
                    <FileQuestion className="w-8 h-8" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Page Not Found</h1>
                    <p className="text-gray-500 mt-2">
                        We couldn't find the page you're looking for. It might have been moved or doesn't exist.
                    </p>
                </div>
                <Link href="/">
                    <Button className="w-full">Return Home</Button>
                </Link>
            </div>
        </div>
    );
}
