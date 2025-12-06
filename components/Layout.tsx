
import { getCurrentRole, getCurrentUser } from '@/lib/auth';
import { SidebarNav } from './SidebarNav';
import { Chatbot } from './Chatbot';
import { getData } from '@/lib/storage';

export default async function Layout({ children }: { children: React.ReactNode }) {
    const role = await getCurrentRole();
    const user = await getCurrentUser();
    const appData = getData(); // Pass data to Client Chatbot for "awareness" without exposing logic 
    // (Ideally logic runs on server via action, but for simplicity/speed/offline-like feel we can pass snapshot or use action)
    // Actually, let's use a Server Action for the chatbot to ensure it always has fresh data.

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row relative">
            {/* Sidebar Navigation */}
            <aside className="w-full md:w-64 bg-white border-b md:border-b-0 md:border-r border-gray-200">
                <SidebarNav role={role} user={user} />
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 p-6 md:p-12 overflow-y-auto max-h-screen">
                <div className="max-w-5xl mx-auto">
                    {children}
                </div>
            </main>

            {/* Floating Chatbot */}
            <Chatbot />
        </div>
    );
}
