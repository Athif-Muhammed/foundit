import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock } from "lucide-react";

export interface ListingCardProps {
  id: string;
  title: string;
  type: "lost" | "found";
  category: string;
  location: string;
  date: string | null;
  status: "active" | "resolved" | "expired" | "deleted" | "unavailable";
  imageUrl?: string;
  community?: string;
}

export function ListingCard({
  id,
  title,
  type,
  category,
  location,
  date,
  status,
  imageUrl,
  community,
}: ListingCardProps) {
  const typeConfig: Record<string, { variant: "warning" | "success"; label: string }> = {
    lost: { variant: "warning", label: "Lost" },
    found: { variant: "success", label: "Found" },
  };

  const typeInfo = typeConfig[type] || typeConfig.lost;

  return (
    <Link
      href={`/items/${id}`}
      className="group block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-sm transition-all group-hover:border-primary/40 group-hover:shadow-md">
        {imageUrl && (
          <div className="relative h-48 overflow-hidden">
            <Image
              src={imageUrl}
              alt=""
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover"
              priority={false}
            />
            <div className="absolute top-2 left-2 flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-black/60 text-white text-xs font-medium">
              <span className={`flex h-2 w-2 rounded-full ${type === "lost" ? "bg-lost" : "bg-found"}`} />
              <span>{typeInfo.label}</span>
            </div>
            {status !== "active" && (
              <div className="absolute top-2 right-2 px-2 py-1 rounded-md bg-destructive text-destructive-foreground text-xs font-medium">
                {status}
              </div>
            )}
          </div>
        )}
        <div className="p-4 flex-1 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge variant={typeInfo.variant}>
              {typeInfo.label}
            </Badge>
            <span className="text-sm text-secondary-foreground">{category}</span>
            {community && (
              <Badge variant="secondary" className="text-xs">
                {community}
              </Badge>
            )}
          </div>
          <h3 className="mt-2 font-heading font-semibold text-foreground line-clamp-2">{title}</h3>
          <div className="mt-auto pt-4 flex flex-col gap-2">
            <div className="flex items-center gap-1.5 text-sm text-secondary-foreground">
              <MapPin className="h-4 w-4" />
              <span>{location}</span>
            </div>
            <div className="flex items-center gap-1.5 text-sm text-secondary-foreground">
              <Clock className="h-4 w-4" />
              <span>{date ?? "Date unknown"}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
