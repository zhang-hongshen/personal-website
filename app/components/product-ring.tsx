import { Link } from "react-router";

import { PRODUCTS, type Product } from "~/lib/products";
import { cn } from "~/lib/utils";
import { ProductIcon } from "./product-icon";

// Draws one or more hub products in the middle with every other connected product on an
// orbit around them, linked by flowing lines. Empty dashed slots leave room for products
// still to come. Products with ring: false stay off the orbit.
export function ProductRing({ hub: hubId, hubs: hubIds, className }: { hub?: string; hubs?: string[]; className?: string }) {
    const ids = hubIds?.length ? hubIds : hubId ? [hubId] : [PRODUCTS[0].id];
    const hubs = ids.map((id) => PRODUCTS.find((p) => p.id === id)).filter((p): p is Product => Boolean(p));
    const activeHubs = hubs.length ? hubs : [PRODUCTS[0]];
    const hubSet = new Set(activeHubs.map((p) => p.id));
    const multi = activeHubs.length > 1;
    const radius = multi ? 38 : 36;

    const others = PRODUCTS.filter((p) => !hubSet.has(p.id) && p.ring !== false);
    const step = 360 / others.length;
    const top = others.findIndex((p) => p.ringTop);
    const start = top >= 0 ? -90 - top * step : -90 + step / 2;
    const at = (deg: number) => {
        const a = (deg * Math.PI) / 180;
        return [50 + radius * Math.cos(a), 50 + radius * Math.sin(a)].map((v) => +v.toFixed(2)) as [number, number];
    };
    const nodes = others.map((p, i) => ({ p, xy: at(start + i * step) }));
    const slots = others.map((_, i) => at(start + (i + 0.5) * step));
    const pos = ([x, y]: [number, number]) => ({ "--x": `${x}%`, "--y": `${y}%` }) as React.CSSProperties;
    const ringStyle = {
        "--ring": activeHubs[0].brand,
        "--ring-2": activeHubs[1]?.brand ?? activeHubs[0].brand,
    } as React.CSSProperties;

    return (
        <div className={cn("product-ring", className)} style={ringStyle}>
            <svg viewBox="0 0 100 100" aria-hidden="true">
                <circle className="ring-orbit" cx="50" cy="50" r={radius} />
                {nodes.map(({ p, xy: [x, y] }, i) => {
                    const flowColor = activeHubs[i % activeHubs.length].brand;
                    return (
                        <g key={p.id}>
                            <line className="ring-link" x1="50" y1="50" x2={x} y2={y} />
                            <line
                                className="ring-flow"
                                x1="50"
                                y1="50"
                                x2={x}
                                y2={y}
                                pathLength={100}
                                style={{ "--flow-color": flowColor, animationDelay: `${-i * 0.9}s` } as React.CSSProperties}
                            />
                        </g>
                    );
                })}
            </svg>
            {slots.map((xy, i) => (
                <span key={i} className="ring-slot" style={pos(xy)} aria-hidden="true" />
            ))}
            {multi ? (
                <div className="ring-hub ring-hub-multi">
                    {activeHubs.map((hub) => (
                        <Link key={hub.id} className="ring-hub-item" to={`/products/${hub.id}/`} aria-label={hub.name} title={hub.name}>
                            <ProductIcon id={hub.id} />
                        </Link>
                    ))}
                </div>
            ) : (
                <Link className="ring-hub" to={`/products/${activeHubs[0].id}/`} aria-label={activeHubs[0].name} title={activeHubs[0].name}>
                    <ProductIcon id={activeHubs[0].id} />
                </Link>
            )}
            {nodes.map(({ p, xy }) => (
                <Link key={p.id} className="ring-node" to={`/products/${p.id}/`} style={pos(xy)} aria-label={p.name} title={p.name}>
                    <ProductIcon id={p.id} />
                </Link>
            ))}
        </div>
    );
}
