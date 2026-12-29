import * as React from "react";

import { cn } from "~/lib/utils";

type CardProps = React.ComponentProps<"div"> & { as?: "div" | "article" };

function Card({ as: Comp = "div", className, ...props }: CardProps) {
    return (
        <Comp
            data-slot="card"
            className={cn("rounded-card border border-border bg-card text-card-foreground shadow-card", className)}
            {...props}
        />
    );
}

export { Card };
