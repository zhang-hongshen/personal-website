import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "~/lib/utils";

const buttonVariants = cva(
    "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-transparent font-semibold transition-[transform,box-shadow,background-color,border-color,color,filter] duration-150 cursor-pointer hover:no-underline active:scale-[0.97] disabled:pointer-events-none disabled:opacity-60 aria-disabled:cursor-default aria-disabled:opacity-60 aria-disabled:shadow-none aria-disabled:transform-none [&_svg]:pointer-events-none [&_svg]:shrink-0",
    {
        variants: {
            variant: {
                default: "liquid-glass-primary text-primary-foreground",
                outline: "liquid-glass-pill text-foreground hover:brightness-[1.03] dark:hover:brightness-110",
                ghost: "text-muted-foreground hover:bg-foreground/[0.06] hover:text-foreground dark:hover:bg-white/[0.08]",
            },
            size: {
                default: "h-11 px-[22px] text-[15px] [&_svg]:size-[18px]",
                sm: "h-9 px-3.5 text-sm font-medium [&_svg]:size-4",
                icon: "size-9 text-[13px] font-medium [&_svg]:size-4",
            },
            lift: {
                true: "hover:-translate-y-px active:translate-y-0 aria-disabled:transform-none",
                false: "",
            },
        },
        defaultVariants: { variant: "default", size: "default", lift: true },
    },
);

function Button({
    className,
    variant,
    size,
    lift,
    asChild = false,
    ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
    const Comp = asChild ? Slot.Root : "button";
    return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, lift, className }))} {...props} />;
}

export { Button, buttonVariants };
