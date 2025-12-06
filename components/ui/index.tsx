
import * as React from "react"
import { cn } from "@/lib/utils"
import { type VideoStatus } from "@/lib/storage"

// Card Component
export function Card({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return (
        <div className={cn("premium-card p-6 scale-[1.01] hover:scale-[1.02] transition-transform", className)} {...props}>
            {children}
        </div>
    )
}

// Badge Component
const statusColors: Record<VideoStatus, string> = {
    "Planning": "bg-gray-100 text-gray-700",
    "Scheduled": "bg-blue-50 text-blue-700",
    "Filmed": "bg-purple-50 text-purple-700",
    "In Edit": "bg-indigo-50 text-indigo-700",
    "Ready": "bg-amber-50 text-amber-700", // Changed to amber for "Pending Review" feel
    "Approved": "bg-green-50 text-green-700",
    "Posted": "bg-green-100 text-green-800",
    "Archived": "bg-gray-100 text-gray-400 italic",
};

export function StatusBadge({ status }: { status: VideoStatus }) {
    return (
        <span className={cn("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border border-transparent", statusColors[status])}>
            {status}
        </span>
    );
}

// Label Component
export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
    return (
        <label className={cn("text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-gray-700 mb-2 block", className)} {...props} />
    )
}

// Input Component
export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
    ({ className, ...props }, ref) => {
        return (
            <input
                className={cn(
                    "premium-input",
                    className
                )}
                ref={ref}
                {...props}
            />
        )
    }
)
Input.displayName = "Input"

// Textarea Component
export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
    ({ className, ...props }, ref) => {
        return (
            <textarea
                className={cn(
                    "flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
                    className
                )}
                ref={ref}
                {...props}
            />
        )
    }
)
Textarea.displayName = "Textarea"

// Button Component
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'default' | 'secondary' | 'outline' | 'ghost' | 'destructive'
    size?: 'default' | 'sm' | 'lg' | 'icon'
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = 'default', size = 'default', ...props }, ref) => {
        return (
            <button
                className={cn(
                    "premium-button",
                    variant === 'default' && "bg-primary text-primary-foreground hover:bg-primary/90",
                    variant === 'secondary' && "bg-secondary text-secondary-foreground hover:bg-secondary/80",
                    variant === 'outline' && "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
                    variant === 'ghost' && "hover:bg-accent hover:text-accent-foreground",
                    variant === 'destructive' && "bg-destructive text-destructive-foreground hover:bg-destructive/90",
                    size === 'default' && "h-10 px-4 py-2",
                    size === 'sm' && "h-9 rounded-md px-3",
                    size === 'lg' && "h-11 rounded-md px-8",
                    size === 'icon' && "h-10 w-10",
                    className
                )}
                ref={ref}
                {...props}
            />
        )
    }
)
Button.displayName = "Button"
