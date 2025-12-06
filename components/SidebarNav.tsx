'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
    LayoutDashboard,
    FileVideo,
    Calendar as CalendarIcon,
    MessageSquare,
    PieChart,
    Settings,
    LogOut,
    PlusCircle,
    Folder,
    FileCheck,
    CreditCard,
    Calendar,
    BarChart3
} from 'lucide-react';
import { UserRole } from '@/lib/auth';
import { logout } from '@/lib/actions';

interface SidebarNavProps {
    role: UserRole;
    user: string;
}

export function SidebarNav({ role, user }: SidebarNavProps) {
    const pathname = usePathname();
    const isAdmin = role === 'admin';

    // Navigation Groups defined inside Client Component
    const planningGroup = [
        { href: '/', label: 'Overview', icon: LayoutDashboard },
        { href: '/plan', label: 'Content Plan', icon: Calendar }, // Changed icon to Calendar
        { href: '/calendar', label: 'Calendar', icon: CalendarIcon }, // Kept original CalendarIcon for this
        { href: '/approvals', label: 'Approvals', icon: FileCheck }, // Added Approvals link
        { href: '/meeting', label: 'Strategy', icon: MessageSquare }, // Changed icon to MessageSquare
    ];

    const workflowGroup = [
        { href: '/requests', label: isAdmin ? 'Client Requests' : 'Requests', icon: PlusCircle },
        { href: '/billing', label: 'Billing', icon: CreditCard }, // Added Billing link
        { href: '/files', label: 'Files', icon: Folder }, // Added Files link
    ];

    const insightsGroup = [
        { href: '/analytics', label: 'Analytics', icon: BarChart3 },
        { href: '/settings', label: 'Settings', icon: Settings },
    ];

    const NavGroup = ({ title, items }: { title: string, items: typeof planningGroup }) => (
        <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-3">{title}</h3>
            <div className="space-y-1">
                {items.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors",
                                isActive
                                    ? "bg-gray-100 text-gray-900"
                                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                            )}
                        >
                            <Icon className={cn("mr-3 h-4 w-4", isActive ? "text-gray-900" : "text-gray-500")} />
                            {item.label}
                        </Link>
                    );
                })}
            </div>
        </div>
    );

    return (
        <div className="flex flex-col h-full bg-white text-gray-900">
            {/* Header */}
            <div className="mb-8 px-6 pt-6">
                <h1 className="text-xl font-semibold tracking-tight text-gray-900">Content Portal</h1>
                <p className="text-xs text-gray-500 mt-1 flex items-center justify-between">
                    <span>Pursuit Visuals</span>
                    <span className="bg-gray-100 px-2 py-0.5 rounded text-gray-700 font-medium">{user}</span>
                </p>
            </div>

            <nav className="flex-1 space-y-8 px-6 overflow-y-auto">
                <NavGroup title="Content" items={planningGroup} />
                <NavGroup title="Workflow" items={workflowGroup} />
                <NavGroup title="Insights" items={insightsGroup} />
            </nav>

            <div className="p-6 border-t border-gray-100 mt-auto">
                <form action={logout}>
                    <button type="submit" className="flex items-center px-3 py-2 text-sm font-medium text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-md w-full transition-colors">
                        <LogOut className="mr-3 h-4 w-4" />
                        Sign Out
                    </button>
                </form>
            </div>
        </div>
    );
}
