import * as React from "react"
import { cn } from "@/lib/utils"

const Button = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'outline' | 'ghost' | 'destructive', size?: 'default' | 'sm' | 'lg' | 'icon' }>(
    ({ className, variant = 'primary', size = 'default', ...props }, ref) => {
        return (
            <button
                ref={ref}
                className={cn(
                    "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
                    variant === 'primary' && "bg-black text-white hover:bg-black/90 shadow",
                    variant === 'outline' && "border border-input bg-transparent shadow-sm hover:bg-accent hover:text-accent-foreground",
                    variant === 'ghost' && "hover:bg-accent hover:text-accent-foreground",
                    variant === 'destructive' && "bg-red-600 text-white hover:bg-red-700 shadow-sm",
                    size === 'default' && "h-9 px-4 py-2",
                    size === 'sm' && "h-8 rounded-md px-3 text-xs",
                    size === 'lg' && "h-10 rounded-md px-8",
                    size === 'icon' && "h-9 w-9",
                    className
                )}
                {...props}
            />
        )
    }
)
Button.displayName = "Button"

export { Button }
