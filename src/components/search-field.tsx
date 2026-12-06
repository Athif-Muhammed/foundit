"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function SearchField({
  placeholder = "Search listings",
  className,
  onSearch,
  initialValue = "",
}: {
  placeholder?: string;
  className?: string;
  onSearch?: (query: string) => void;
  initialValue?: string;
}) {
  return (
    <div className={cn("relative w-full", className)}>
      <div className="flex items-center gap-2">
        <Input
          placeholder={placeholder}
          className="pl-10 h-11 text-base"
          defaultValue={initialValue}
          onChange={(e) => {
            if (onSearch) onSearch(e.target.value);
          }}
        />
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-secondary-foreground" />
      </div>
    </div>
  );
}
