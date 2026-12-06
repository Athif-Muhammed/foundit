export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string | null
          email: string | null
          role: 'user' | 'moderator' | 'administrator'
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          full_name?: string | null
          email?: string | null
          role?: 'user' | 'moderator' | 'administrator'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          full_name?: string | null
          email?: string | null
          role?: 'user' | 'moderator' | 'administrator'
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      communities: {
        Row: {
          id: string
          name: string
          description: string | null
          public_identifier: string
          approximate_location: string | null
          visibility: 'public' | 'restricted'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          public_identifier: string
          approximate_location?: string | null
          visibility?: 'public' | 'restricted'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          public_identifier?: string
          approximate_location?: string | null
          visibility?: 'public' | 'restricted'
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      community_memberships: {
        Row: {
          id: string
          community_id: string
          user_id: string
          role: 'member' | 'moderator'
          created_at: string
        }
        Insert: {
          id?: string
          community_id: string
          user_id: string
          role?: 'member' | 'moderator'
          created_at?: string
        }
        Update: {
          id?: string
          community_id?: string
          user_id?: string
          role?: 'member' | 'moderator'
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'community_memberships_community_id_fkey'
            columns: ['community_id']
            isOneToOne: false
            referencedRelation: 'communities'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'community_memberships_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          }
        ]
      }
      items: {
        Row: {
          id: string
          reporter_id: string
          community_id: string
          title: string
          category: string
          description: string
          colour: string
          brand: string | null
          approximate_location: string
          date_lost_or_found: string | null
          approximate_time: string | null
          type: 'lost' | 'found'
          status: 'active' | 'resolved' | 'expired' | 'deleted' | 'unavailable'
          safe_handover_location: string | null
          created_at: string
          updated_at: string
          expires_at: string | null
        }
        Insert: {
          id?: string
          reporter_id: string
          community_id: string
          title: string
          category: string
          description: string
          colour: string
          brand?: string | null
          approximate_location: string
          date_lost_or_found: string | null
          approximate_time?: string | null
          type: 'lost' | 'found'
          status?: 'active' | 'resolved' | 'expired' | 'deleted' | 'unavailable'
          safe_handover_location?: string | null
          created_at?: string
          updated_at?: string
          expires_at?: string | null
        }
        Update: {
          id?: string
          reporter_id?: string
          community_id?: string
          title?: string
          category?: string
          description?: string
          colour?: string
          brand?: string | null
          approximate_location?: string
          date_lost_or_found?: string | null
          approximate_time?: string | null
          type?: 'lost' | 'found'
          status?: 'active' | 'resolved' | 'expired' | 'deleted' | 'unavailable'
          safe_handover_location?: string | null
          created_at?: string
          updated_at?: string
          expires_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'items_reporter_id_fkey'
            columns: ['reporter_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'items_community_id_fkey'
            columns: ['community_id']
            isOneToOne: false
            referencedRelation: 'communities'
            referencedColumns: ['id']
          }
        ]
      }
      item_images: {
        Row: {
          id: string
          item_id: string
          storage_path: string
          is_public: boolean
          created_at: string
        }
        Insert: {
          id?: string
          item_id: string
          storage_path: string
          is_public?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          item_id?: string
          storage_path?: string
          is_public?: boolean
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'item_images_item_id_fkey'
            columns: ['item_id']
            isOneToOne: false
            referencedRelation: 'items'
            referencedColumns: ['id']
          }
        ]
      }
      item_private_details: {
        Row: {
          id: string
          item_id: string
          serial_number: string | null
          id_number: string | null
          owner_contact: string | null
          identifying_marks: string | null
          other_evidence: string | null
          updated_at: string
        }
        Insert: {
          id?: string
          item_id: string
          serial_number?: string | null
          id_number?: string | null
          owner_contact?: string | null
          identifying_marks?: string | null
          other_evidence?: string | null
          updated_at?: string
        }
        Update: {
          id?: string
          item_id?: string
          serial_number?: string | null
          id_number?: string | null
          owner_contact?: string | null
          identifying_marks?: string | null
          other_evidence?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'item_private_details_item_id_fkey'
            columns: ['item_id']
            isOneToOne: true
            referencedRelation: 'items'
            referencedColumns: ['id']
          }
        ]
      }
      claims: {
        Row: {
          id: string
          item_id: string
          claimant_id: string
          claim_type: string
          identifying_details: string
          evidence_notes: string | null
          status: 'pending' | 'approved' | 'rejected' | 'cancelled' | 'completed'
          reviewed_by: string | null
          reviewed_at: string | null
          returned_at: string | null
          returned_by: string | null
          decision_reason: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          item_id: string
          claimant_id: string
          claim_type?: string
          identifying_details: string
          evidence_notes?: string | null
          status?: 'pending' | 'approved' | 'rejected' | 'cancelled' | 'completed'
          reviewed_by?: string | null
          reviewed_at?: string | null
          returned_at?: string | null
          returned_by?: string | null
          decision_reason?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          item_id?: string
          claimant_id?: string
          claim_type?: string
          identifying_details?: string
          evidence_notes?: string | null
          status?: 'pending' | 'approved' | 'rejected' | 'cancelled' | 'completed'
          reviewed_by?: string | null
          reviewed_at?: string | null
          returned_at?: string | null
          returned_by?: string | null
          decision_reason?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'claims_item_id_fkey'
            columns: ['item_id']
            isOneToOne: false
            referencedRelation: 'items'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'claims_claimant_id_fkey'
            columns: ['claimant_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'claims_reviewed_by_fkey'
            columns: ['reviewed_by']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'claims_returned_by_fkey'
            columns: ['returned_by']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          }
        ]
      }
      matches: {
        Row: {
          id: string
          lost_item_id: string
          found_item_id: string
          score: number
          category_score: number
          location_score: number
          date_score: number
          description_score: number
          colour_brand_score: number
          created_at: string
        }
        Insert: {
          id?: string
          lost_item_id: string
          found_item_id: string
          score: number
          category_score?: number
          location_score?: number
          date_score?: number
          description_score?: number
          colour_brand_score?: number
          created_at?: string
        }
        Update: {
          id?: string
          lost_item_id?: string
          found_item_id?: string
          score?: number
          category_score?: number
          location_score?: number
          date_score?: number
          description_score?: number
          colour_brand_score?: number
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'matches_lost_item_id_fkey'
            columns: ['lost_item_id']
            isOneToOne: false
            referencedRelation: 'items'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'matches_found_item_id_fkey'
            columns: ['found_item_id']
            isOneToOne: false
            referencedRelation: 'items'
            referencedColumns: ['id']
          }
        ]
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          type: string
          title: string
          body: string
          read: boolean
          link: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          type: string
          title: string
          body: string
          read?: boolean
          link?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          type?: string
          title?: string
          body?: string
          read?: boolean
          link?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'notifications_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          }
        ]
      }
      moderation_reports: {
        Row: {
          id: string
          reporter_id: string
          reported_item_id: string | null
          reported_claim_id: string | null
          reported_user_id: string | null
          reason: string
          status: 'open' | 'reviewed' | 'dismissed'
          reviewed_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          reporter_id: string
          reported_item_id?: string | null
          reported_claim_id?: string | null
          reported_user_id?: string | null
          reason: string
          status?: 'open' | 'reviewed' | 'dismissed'
          reviewed_by?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          reporter_id?: string
          reported_item_id?: string | null
          reported_claim_id?: string | null
          reported_user_id?: string | null
          reason?: string
          status?: 'open' | 'reviewed' | 'dismissed'
          reviewed_by?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'moderation_reports_reporter_id_fkey'
            columns: ['reporter_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'moderation_reports_reported_item_id_fkey'
            columns: ['reported_item_id']
            isOneToOne: false
            referencedRelation: 'items'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'moderation_reports_reported_claim_id_fkey'
            columns: ['reported_claim_id']
            isOneToOne: false
            referencedRelation: 'claims'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'moderation_reports_reported_user_id_fkey'
            columns: ['reported_user_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'moderation_reports_reviewed_by_fkey'
            columns: ['reviewed_by']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          }
        ]
      }
      audit_logs: {
        Row: {
          id: string
          actor_id: string | null
          action: string
          target_type: string
          target_id: string
          metadata: Json | null
          created_at: string
        }
        Insert: {
          id?: string
          actor_id?: string | null
          action: string
          target_type: string
          target_id: string
          metadata?: Json | null
          created_at?: string
        }
        Update: {
          id?: string
          actor_id?: string | null
          action?: string
          target_type?: string
          target_id?: string
          metadata?: Json | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'audit_logs_actor_id_fkey'
            columns: ['actor_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          }
        ]
      }
    }
    Views: Record<never, never>
    Functions: {
      report_item: {
        Args: { p_item: Json; p_private_details: string; p_images: string[] }
        Returns: Database['public']['Tables']['items']['Row']
      }
      match_items: {
        Args: { p_community_id: string; p_item_id?: string }
        Returns: number
      }
      claim_submit: {
        Args: { p_item_id: string; p_identifying_details: string; p_evidence_notes: string | null }
        Returns: Database['public']['Tables']['claims']['Row']
      }
      claim_decide: {
        Args: {
          p_claim_id: string
          p_status: string
          p_reviewed_by: string
          p_decision_reason: string | null
        }
        Returns: undefined
      }
    }
    Enums: Record<never, never>
    CompositeTypes: Record<never, never>
  }
}

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]
