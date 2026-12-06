export type ItemType = "lost" | "found";

export type ItemStatus = "active" | "resolved" | "expired" | "deleted" | "unavailable";

export type CommunityVisibility = "public" | "restricted";

export interface Community {
  id: string;
  name: string;
  description: string;
  public_identifier: string;
  approximate_location: string;
  visibility: CommunityVisibility;
  created_at: string;
  updated_at: string;
}

export interface Item {
  id: string;
  reporter_id: string;
  community_id: string;
  title: string;
  category: string;
  description: string;
  colour: string;
  brand: string | null;
  approximate_location: string;
  date_lost_or_found: string;
  approximate_time: string | null;
  type: ItemType;
  status: ItemStatus;
  safe_handover_location: string | null;
  created_at: string;
  updated_at: string;
  expires_at: string | null;
}

export interface ItemImage {
  id: string;
  item_id: string;
  storage_path: string;
  is_public: boolean;
  created_at: string;
}

export interface Claim {
  id: string;
  item_id: string;
  claimant_id: string;
  claim_type: string;
  identifying_details: string;
  evidence_notes: string | null;
  status: "pending" | "approved" | "rejected" | "cancelled" | "completed";
  reviewed_by: string | null;
  reviewed_at: string | null;
  decision_reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface Match {
  id: string;
  lost_item_id: string;
  found_item_id: string;
  score: number;
  category_score: number;
  location_score: number;
  date_score: number;
  description_score: number;
  colour_brand_score: number;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: "match" | "claim_new" | "claim_status" | "recovery" | "expiration";
  title: string;
  body: string;
  read: boolean;
  link: string | null;
  created_at: string;
}
