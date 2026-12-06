// Development fixtures only — NOT for production use.
// Replace with real Supabase data in Phase 4.

import { Item, Community } from "@/types";

export const DEV_COMMUNITIES: Community[] = [
  {
    id: "main-campus",
    name: "Main Campus",
    description: "Central campus community for students and staff.",
    public_identifier: "main-campus",
    approximate_location: "Main Quad",
    visibility: "public",
    created_at: "2024-01-01T00:00:00Z",
    updated_at: "2024-01-01T00:00:00Z",
  },
  {
    id: "north-campus",
    name: "North Campus",
    description: "North campus residence and academic buildings.",
    public_identifier: "north-campus",
    approximate_location: "North Residence Halls",
    visibility: "public",
    created_at: "2024-01-01T00:00:00Z",
    updated_at: "2024-01-01T00:00:00Z",
  },
];

export const DEV_ITEMS: Item[] = [
  {
    id: "item-001",
    reporter_id: "user-001",
    community_id: "main-campus",
    title: "Black leather wallet",
    category: "Accessories",
    description: "Black leather wallet with student ID and campus card inside.",
    colour: "Black",
    brand: null,
    approximate_location: "Library, 2nd floor",
    date_lost_or_found: "2024-12-01",
    approximate_time: "14:30",
    type: "lost",
    status: "active",
    safe_handover_location: null,
    created_at: "2024-12-01T14:30:00Z",
    updated_at: "2024-12-01T14:30:00Z",
    expires_at: "2025-01-01T00:00:00Z",
  },
  {
    id: "item-002",
    reporter_id: "user-002",
    community_id: "main-campus",
    title: "Blue water bottle",
    category: "Electronics",
    description: "Blue reusable water bottle found near the cafeteria.",
    colour: "Blue",
    brand: null,
    approximate_location: "Cafeteria",
    date_lost_or_found: "2024-12-02",
    approximate_time: "12:15",
    type: "found",
    status: "active",
    safe_handover_location: "Security desk, Building A",
    created_at: "2024-12-02T12:15:00Z",
    updated_at: "2024-12-02T12:15:00Z",
    expires_at: "2025-01-02T00:00:00Z",
  },
  {
    id: "item-003",
    reporter_id: "user-003",
    community_id: "main-campus",
    title: "Silver laptop",
    category: "Electronics",
    description: "Silver laptop in a gray sleeve.",
    colour: "Silver",
    brand: null,
    approximate_location: "Lecture Hall B",
    date_lost_or_found: "2024-11-28",
    approximate_time: "10:00",
    type: "lost",
    status: "active",
    safe_handover_location: null,
    created_at: "2024-11-28T10:00:00Z",
    updated_at: "2024-11-28T10:00:00Z",
    expires_at: "2024-12-28T00:00:00Z",
  },
  {
    id: "item-004",
    reporter_id: "user-004",
    community_id: "north-campus",
    title: "Red backpack",
    category: "Bags",
    description: "Red backpack with notebooks inside.",
    colour: "Red",
    brand: null,
    approximate_location: "North Campus Gym",
    date_lost_or_found: "2024-12-03",
    approximate_time: "16:45",
    type: "found",
    status: "active",
    safe_handover_location: "Front desk, North Gym",
    created_at: "2024-12-03T16:45:00Z",
    updated_at: "2024-12-03T16:45:00Z",
    expires_at: "2025-01-03T00:00:00Z",
  },
  {
    id: "item-005",
    reporter_id: "user-005",
    community_id: "main-campus",
    title: "Gold keychain",
    category: "Keys",
    description: "House and car keys on a gold keychain.",
    colour: "Gold",
    brand: null,
    approximate_location: "Student Union",
    date_lost_or_found: "2024-11-30",
    approximate_time: "18:00",
    type: "lost",
    status: "resolved",
    safe_handover_location: null,
    created_at: "2024-11-30T18:00:00Z",
    updated_at: "2024-12-01T09:00:00Z",
    expires_at: "2024-12-30T00:00:00Z",
  },
];

export function getDevItems(filters?: {
  type?: Item["type"];
  communityId?: string;
  status?: Item["status"];
}): Item[] {
  return DEV_ITEMS.filter((item) => {
    if (filters?.type && item.type !== filters.type) return false;
    if (filters?.communityId && item.community_id !== filters.communityId) return false;
    if (filters?.status && item.status !== filters.status) return false;
    return true;
  });
}
