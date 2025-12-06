
import { AlertCircle, CheckCircle2 } from "lucide-react";

interface NotificationBannerProps {
    type: 'approval' | 'info';
    count: number;
    message: string;
}

export function NotificationBanner({ type, count, message }: NotificationBannerProps) {
    if (count === 0) return null;

    return (
        <div className={`mb-6 p-4 rounded-lg flex items-start gap-3 ${type === 'approval' ? 'bg-amber-50 text-amber-900 border border-amber-200' : 'bg-blue-50 text-blue-900 border border-blue-200'
            }`}>
            {type === 'approval' ? <AlertCircle className="h-5 w-5 mt-0.5" /> : <CheckCircle2 className="h-5 w-5" />}
            <div>
                <h4 className="font-semibold">{count} {type === 'approval' ? 'Action Required' : 'Update'}</h4>
                <p className="text-sm mt-1">{message}</p>
            </div>
        </div>
    );
}
