export default function Loading() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="space-y-4 text-center">
                <div className="w-12 h-12 border-4 border-gray-200 border-t-black rounded-full animate-spin mx-auto"></div>
                <p className="text-gray-500 text-sm animate-pulse">Loading content...</p>
            </div>
        </div>
    );
}
