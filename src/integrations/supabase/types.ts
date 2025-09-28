export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      admin_actions: {
        Row: {
          action_type: string
          admin_id: string
          created_at: string
          details: Json | null
          id: string
          target_id: string | null
          target_type: string
        }
        Insert: {
          action_type: string
          admin_id: string
          created_at?: string
          details?: Json | null
          id?: string
          target_id?: string | null
          target_type: string
        }
        Update: {
          action_type?: string
          admin_id?: string
          created_at?: string
          details?: Json | null
          id?: string
          target_id?: string | null
          target_type?: string
        }
        Relationships: []
      }
      amenities: {
        Row: {
          category: string | null
          created_at: string
          icon_name: string | null
          id: string
          key: string
          label: string
        }
        Insert: {
          category?: string | null
          created_at?: string
          icon_name?: string | null
          id?: string
          key: string
          label: string
        }
        Update: {
          category?: string | null
          created_at?: string
          icon_name?: string | null
          id?: string
          key?: string
          label?: string
        }
        Relationships: []
      }
      analytics_detailed: {
        Row: {
          city: string | null
          country: string | null
          created_at: string
          device_type: string | null
          event_data: Json | null
          event_type: string
          id: string
          ip_address: unknown | null
          listing_id: string | null
          page_url: string | null
          referrer: string | null
          session_id: string | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          city?: string | null
          country?: string | null
          created_at?: string
          device_type?: string | null
          event_data?: Json | null
          event_type: string
          id?: string
          ip_address?: unknown | null
          listing_id?: string | null
          page_url?: string | null
          referrer?: string | null
          session_id?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          city?: string | null
          country?: string | null
          created_at?: string
          device_type?: string | null
          event_data?: Json | null
          event_type?: string
          id?: string
          ip_address?: unknown | null
          listing_id?: string | null
          page_url?: string | null
          referrer?: string | null
          session_id?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      analytics_events: {
        Row: {
          created_at: string
          event_type: string
          id: string
          listing_id: string | null
          meta: Json | null
          user_id: string | null
        }
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          listing_id?: string | null
          meta?: Json | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          listing_id?: string | null
          meta?: Json | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "analytics_events_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      calendar_blocks: {
        Row: {
          created_at: string
          created_by: string
          end_date: string
          id: string
          listing_id: string
          reason: string | null
          start_date: string
        }
        Insert: {
          created_at?: string
          created_by: string
          end_date: string
          id?: string
          listing_id: string
          reason?: string | null
          start_date: string
        }
        Update: {
          created_at?: string
          created_by?: string
          end_date?: string
          id?: string
          listing_id?: string
          reason?: string | null
          start_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "calendar_blocks_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_messages: {
        Row: {
          created_at: string
          id: string
          inquiry_id: string
          message: string
          read_by_recipient: boolean
          sender_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          inquiry_id: string
          message: string
          read_by_recipient?: boolean
          sender_id: string
        }
        Update: {
          created_at?: string
          id?: string
          inquiry_id?: string
          message?: string
          read_by_recipient?: boolean
          sender_id?: string
        }
        Relationships: []
      }
      discount_codes: {
        Row: {
          active: boolean | null
          applicable_listings: Json | null
          code: string
          created_at: string
          description: string | null
          end_date: string
          id: string
          max_discount_amount: number | null
          min_booking_amount: number | null
          owner_id: string
          start_date: string
          title: string
          type: string
          usage_count: number | null
          usage_limit: number | null
          value: number
        }
        Insert: {
          active?: boolean | null
          applicable_listings?: Json | null
          code: string
          created_at?: string
          description?: string | null
          end_date: string
          id?: string
          max_discount_amount?: number | null
          min_booking_amount?: number | null
          owner_id: string
          start_date: string
          title: string
          type: string
          usage_count?: number | null
          usage_limit?: number | null
          value: number
        }
        Update: {
          active?: boolean | null
          applicable_listings?: Json | null
          code?: string
          created_at?: string
          description?: string | null
          end_date?: string
          id?: string
          max_discount_amount?: number | null
          min_booking_amount?: number | null
          owner_id?: string
          start_date?: string
          title?: string
          type?: string
          usage_count?: number | null
          usage_limit?: number | null
          value?: number
        }
        Relationships: []
      }
      featured_listings: {
        Row: {
          active: boolean | null
          campaign_id: string | null
          clicks: number | null
          conversions: number | null
          cost_per_day: number | null
          created_at: string
          end_date: string
          id: string
          impressions: number | null
          listing_id: string
          position: string | null
          priority: number | null
          start_date: string
          total_cost: number | null
        }
        Insert: {
          active?: boolean | null
          campaign_id?: string | null
          clicks?: number | null
          conversions?: number | null
          cost_per_day?: number | null
          created_at?: string
          end_date: string
          id?: string
          impressions?: number | null
          listing_id: string
          position?: string | null
          priority?: number | null
          start_date: string
          total_cost?: number | null
        }
        Update: {
          active?: boolean | null
          campaign_id?: string | null
          clicks?: number | null
          conversions?: number | null
          cost_per_day?: number | null
          created_at?: string
          end_date?: string
          id?: string
          impressions?: number | null
          listing_id?: string
          position?: string | null
          priority?: number | null
          start_date?: string
          total_cost?: number | null
        }
        Relationships: []
      }
      inquiries: {
        Row: {
          created_at: string
          customer_id: string
          date_of_event: string | null
          guest_count: number | null
          id: string
          listing_id: string
          message: string | null
          occasion: string | null
          owner_seen: boolean | null
          phone: string
          status: string | null
        }
        Insert: {
          created_at?: string
          customer_id: string
          date_of_event?: string | null
          guest_count?: number | null
          id?: string
          listing_id: string
          message?: string | null
          occasion?: string | null
          owner_seen?: boolean | null
          phone: string
          status?: string | null
        }
        Update: {
          created_at?: string
          customer_id?: string
          date_of_event?: string | null
          guest_count?: number | null
          id?: string
          listing_id?: string
          message?: string | null
          occasion?: string | null
          owner_seen?: boolean | null
          phone?: string
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inquiries_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listings: {
        Row: {
          address: string | null
          admin_notes: string | null
          amenities: Json | null
          analytics: Json | null
          capacity: number | null
          category: string | null
          city: string
          created_at: string
          description: string | null
          google_map_url: string | null
          id: string
          images: Json | null
          owner_id: string
          published_at: string | null
          rejection_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          slug: string
          starting_price: number | null
          status: Database["public"]["Enums"]["listing_status"]
          title: string
          type: Database["public"]["Enums"]["listing_type"]
          updated_at: string
          verified_by_jashn: boolean | null
          website_url: string | null
        }
        Insert: {
          address?: string | null
          admin_notes?: string | null
          amenities?: Json | null
          analytics?: Json | null
          capacity?: number | null
          category?: string | null
          city: string
          created_at?: string
          description?: string | null
          google_map_url?: string | null
          id?: string
          images?: Json | null
          owner_id: string
          published_at?: string | null
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          slug: string
          starting_price?: number | null
          status?: Database["public"]["Enums"]["listing_status"]
          title: string
          type: Database["public"]["Enums"]["listing_type"]
          updated_at?: string
          verified_by_jashn?: boolean | null
          website_url?: string | null
        }
        Update: {
          address?: string | null
          admin_notes?: string | null
          amenities?: Json | null
          analytics?: Json | null
          capacity?: number | null
          category?: string | null
          city?: string
          created_at?: string
          description?: string | null
          google_map_url?: string | null
          id?: string
          images?: Json | null
          owner_id?: string
          published_at?: string | null
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          slug?: string
          starting_price?: number | null
          status?: Database["public"]["Enums"]["listing_status"]
          title?: string
          type?: Database["public"]["Enums"]["listing_type"]
          updated_at?: string
          verified_by_jashn?: boolean | null
          website_url?: string | null
        }
        Relationships: []
      }
      marketing_campaigns: {
        Row: {
          budget: number | null
          created_at: string
          description: string | null
          end_date: string
          id: string
          metrics: Json | null
          owner_id: string
          settings: Json | null
          spent: number | null
          start_date: string
          status: string
          target_listings: Json | null
          title: string
          type: string
          updated_at: string
        }
        Insert: {
          budget?: number | null
          created_at?: string
          description?: string | null
          end_date: string
          id?: string
          metrics?: Json | null
          owner_id: string
          settings?: Json | null
          spent?: number | null
          start_date: string
          status?: string
          target_listings?: Json | null
          title: string
          type: string
          updated_at?: string
        }
        Update: {
          budget?: number | null
          created_at?: string
          description?: string | null
          end_date?: string
          id?: string
          metrics?: Json | null
          owner_id?: string
          settings?: Json | null
          spent?: number | null
          start_date?: string
          status?: string
          target_listings?: Json | null
          title?: string
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string
          data: Json | null
          expires_at: string | null
          id: string
          message: string
          read: boolean
          title: string
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          data?: Json | null
          expires_at?: string | null
          id?: string
          message: string
          read?: boolean
          title: string
          type?: string
          user_id: string
        }
        Update: {
          created_at?: string
          data?: Json | null
          expires_at?: string | null
          id?: string
          message?: string
          read?: boolean
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      platform_statistics: {
        Row: {
          created_at: string
          id: string
          new_listings_today: number | null
          new_users_today: number | null
          pending_listings: number | null
          published_listings: number | null
          stat_date: string
          total_inquiries: number | null
          total_listings: number | null
          total_users: number | null
        }
        Insert: {
          created_at?: string
          id?: string
          new_listings_today?: number | null
          new_users_today?: number | null
          pending_listings?: number | null
          published_listings?: number | null
          stat_date?: string
          total_inquiries?: number | null
          total_listings?: number | null
          total_users?: number | null
        }
        Update: {
          created_at?: string
          id?: string
          new_listings_today?: number | null
          new_users_today?: number | null
          pending_listings?: number | null
          published_listings?: number | null
          stat_date?: string
          total_inquiries?: number | null
          total_listings?: number | null
          total_users?: number | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          id: string
          name: string | null
          phone: string | null
          role: Database["public"]["Enums"]["app_role"]
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          id?: string
          name?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          id?: string
          name?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      referrals: {
        Row: {
          completed_at: string | null
          created_at: string
          id: string
          referral_code: string
          referred_id: string
          referrer_id: string
          rewards_earned: number | null
          status: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          id?: string
          referral_code: string
          referred_id: string
          referrer_id: string
          rewards_earned?: number | null
          status?: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          id?: string
          referral_code?: string
          referred_id?: string
          referrer_id?: string
          rewards_earned?: number | null
          status?: string
        }
        Relationships: []
      }
      review_responses: {
        Row: {
          created_at: string
          id: string
          responded_by: string
          response_text: string
          review_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          responded_by: string
          response_text: string
          review_id: string
        }
        Update: {
          created_at?: string
          id?: string
          responded_by?: string
          response_text?: string
          review_id?: string
        }
        Relationships: []
      }
      reviews: {
        Row: {
          comment: string | null
          created_at: string
          id: string
          listing_id: string
          moderated: boolean | null
          owner_reply: string | null
          rating: number | null
          user_id: string
        }
        Insert: {
          comment?: string | null
          created_at?: string
          id?: string
          listing_id: string
          moderated?: boolean | null
          owner_reply?: string | null
          rating?: number | null
          user_id: string
        }
        Update: {
          comment?: string | null
          created_at?: string
          id?: string
          listing_id?: string
          moderated?: boolean | null
          owner_reply?: string | null
          rating?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      security_events: {
        Row: {
          created_at: string
          event_type: string
          id: string
          ip_address: unknown | null
          metadata: Json | null
          severity: string
          user_agent: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          ip_address?: unknown | null
          metadata?: Json | null
          severity?: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          ip_address?: unknown | null
          metadata?: Json | null
          severity?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      social_connections: {
        Row: {
          connected_at: string
          id: string
          provider: string
          provider_data: Json | null
          provider_id: string
          user_id: string
        }
        Insert: {
          connected_at?: string
          id?: string
          provider: string
          provider_data?: Json | null
          provider_id: string
          user_id: string
        }
        Update: {
          connected_at?: string
          id?: string
          provider?: string
          provider_data?: Json | null
          provider_id?: string
          user_id?: string
        }
        Relationships: []
      }
      social_shares: {
        Row: {
          created_at: string
          id: string
          listing_id: string
          platform: string
          share_url: string | null
          shared_by: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          listing_id: string
          platform: string
          share_url?: string | null
          shared_by?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          listing_id?: string
          platform?: string
          share_url?: string | null
          shared_by?: string | null
        }
        Relationships: []
      }
      user_follows: {
        Row: {
          created_at: string
          follower_id: string
          following_id: string
          id: string
        }
        Insert: {
          created_at?: string
          follower_id: string
          following_id: string
          id?: string
        }
        Update: {
          created_at?: string
          follower_id?: string
          following_id?: string
          id?: string
        }
        Relationships: []
      }
      user_preferences: {
        Row: {
          created_at: string
          data: Json
          id: string
          preference_type: string
          user_id: string
          weight: number
        }
        Insert: {
          created_at?: string
          data?: Json
          id?: string
          preference_type: string
          user_id: string
          weight?: number
        }
        Update: {
          created_at?: string
          data?: Json
          id?: string
          preference_type?: string
          user_id?: string
          weight?: number
        }
        Relationships: []
      }
      user_reputation: {
        Row: {
          average_rating: number | null
          created_at: string
          id: string
          reviews_given: number | null
          reviews_received: number | null
          successful_bookings: number | null
          total_bookings: number | null
          trust_score: number | null
          updated_at: string
          user_id: string
          verification_level: number | null
        }
        Insert: {
          average_rating?: number | null
          created_at?: string
          id?: string
          reviews_given?: number | null
          reviews_received?: number | null
          successful_bookings?: number | null
          total_bookings?: number | null
          trust_score?: number | null
          updated_at?: string
          user_id: string
          verification_level?: number | null
        }
        Update: {
          average_rating?: number | null
          created_at?: string
          id?: string
          reviews_given?: number | null
          reviews_received?: number | null
          successful_bookings?: number | null
          total_bookings?: number | null
          trust_score?: number | null
          updated_at?: string
          user_id?: string
          verification_level?: number | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          assigned_at: string
          assigned_by: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          assigned_at?: string
          assigned_by?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          assigned_at?: string
          assigned_by?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_verifications: {
        Row: {
          created_at: string
          id: string
          status: string
          updated_at: string
          user_id: string
          verification_data: Json | null
          verification_type: string
          verified_at: string | null
          verified_by: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          status?: string
          updated_at?: string
          user_id: string
          verification_data?: Json | null
          verification_type: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          status?: string
          updated_at?: string
          user_id?: string
          verification_data?: Json | null
          verification_type?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: []
      }
      venue_follows: {
        Row: {
          created_at: string
          id: string
          user_id: string
          venue_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          user_id: string
          venue_id: string
        }
        Update: {
          created_at?: string
          id?: string
          user_id?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "venue_follows_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      wishlists: {
        Row: {
          created_at: string
          id: string
          listing_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          listing_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          listing_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wishlists_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      generate_referral_code: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: {
        Args: { _user_id: string }
        Returns: boolean
      }
      log_slow_query: {
        Args: {
          execution_time_ms: number
          query_text: string
          result_count?: number
        }
        Returns: undefined
      }
      update_platform_statistics: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
    }
    Enums: {
      app_role: "customer" | "venue_owner" | "service_owner" | "admin"
      listing_status: "pending" | "published" | "rejected" | "archived"
      listing_type: "venue" | "service"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["customer", "venue_owner", "service_owner", "admin"],
      listing_status: ["pending", "published", "rejected", "archived"],
      listing_type: ["venue", "service"],
    },
  },
} as const
