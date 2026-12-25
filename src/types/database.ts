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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      analytics_events: {
        Row: {
          access_bucket: string | null
          created_at: string
          event_type: string
          guest_id: string | null
          id: number
          invitation_id: string
          metadata: Json
          session_id: string | null
        }
        Insert: {
          access_bucket?: string | null
          created_at?: string
          event_type: string
          guest_id?: string | null
          id?: never
          invitation_id: string
          metadata?: Json
          session_id?: string | null
        }
        Update: {
          access_bucket?: string | null
          created_at?: string
          event_type?: string
          guest_id?: string | null
          id?: never
          invitation_id?: string
          metadata?: Json
          session_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "analytics_events_guest_id_fkey"
            columns: ["guest_id"]
            isOneToOne: false
            referencedRelation: "guests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "analytics_events_invitation_id_fkey"
            columns: ["invitation_id"]
            isOneToOne: false
            referencedRelation: "invitations"
            referencedColumns: ["id"]
          },
        ]
      }
      analytics_daily: {
        Row: {
          invitation_id: string
          day: string
          total_opens: number
          unique_daily_visitors: number
          cover_opened: number
        }
        Insert: {
          invitation_id: string
          day: string
          total_opens?: number
          unique_daily_visitors?: number
          cover_opened?: number
        }
        Update: {
          invitation_id?: string
          day?: string
          total_opens?: number
          unique_daily_visitors?: number
          cover_opened?: number
        }
        Relationships: [
          {
            foreignKeyName: "analytics_daily_invitation_id_fkey"
            columns: ["invitation_id"]
            isOneToOne: false
            referencedRelation: "invitations"
            referencedColumns: ["id"]
          },
        ]
      }
      checkout_customers: {
        Row: {
          email: string
          full_name: string
          id: string
          owner_user_id: string | null
          portal_approved_at: string | null
          portal_claimed_at: string | null
          portal_approved_by: string | null
        }
        Insert: {
          email: string
          full_name: string
          id?: string
          owner_user_id?: string | null
          portal_approved_at?: string | null
          portal_claimed_at?: string | null
          portal_approved_by?: string | null
        }
        Update: {
          email?: string
          full_name?: string
          id?: string
          owner_user_id?: string | null
          portal_approved_at?: string | null
          portal_claimed_at?: string | null
          portal_approved_by?: string | null
        }
        Relationships: []
      }
      checkout_orders: {
        Row: {
          created_at: string
          customer_id: string
          event_type: string
          id: string
          invitation_id: string | null
          price_idr: number
          submission_id: string
          template_name: string
          theme_id: string
          transfer_account_holder: string
          transfer_account_number: string
          transfer_bank: string
        }
        Insert: {
          created_at?: string
          customer_id: string
          event_type: string
          id?: string
          invitation_id?: string | null
          price_idr: number
          submission_id: string
          template_name: string
          theme_id: string
          transfer_account_holder: string
          transfer_account_number: string
          transfer_bank: string
        }
        Update: {
          created_at?: string
          customer_id?: string
          event_type?: string
          id?: string
          invitation_id?: string | null
          price_idr?: number
          submission_id?: string
          template_name?: string
          theme_id?: string
          transfer_account_holder?: string
          transfer_account_number?: string
          transfer_bank?: string
        }
        Relationships: [
          {
            foreignKeyName: "checkout_orders_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "checkout_customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "checkout_orders_invitation_id_fkey"
            columns: ["invitation_id"]
            isOneToOne: true
            referencedRelation: "invitations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "checkout_orders_theme_id_fkey"
            columns: ["theme_id"]
            isOneToOne: false
            referencedRelation: "themes"
            referencedColumns: ["id"]
          },
        ]
      }
      checkout_payment_account: {
        Row: {
          account_holder: string
          account_number: string
          bank: string
          id: boolean
          is_active: boolean
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          account_holder: string
          account_number: string
          bank: string
          id?: boolean
          is_active?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          account_holder?: string
          account_number?: string
          bank?: string
          id?: boolean
          is_active?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      checkout_payments: {
        Row: {
          amount_idr: number
          order_id: string
          reference: string
          verified_at: string
          verified_by: string | null
        }
        Insert: {
          amount_idr: number
          order_id: string
          reference: string
          verified_at?: string
          verified_by?: string | null
        }
        Update: {
          amount_idr?: number
          order_id?: string
          reference?: string
          verified_at?: string
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "checkout_payments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "checkout_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      gallery_items: {
        Row: {
          alt_text: string | null
          aspect_ratio: string
          caption: string | null
          created_at: string
          id: string
          image_path: string
          invitation_id: string
          sort_order: number
        }
        Insert: {
          alt_text?: string | null
          aspect_ratio?: string
          caption?: string | null
          created_at?: string
          id?: string
          image_path: string
          invitation_id: string
          sort_order?: number
        }
        Update: {
          alt_text?: string | null
          aspect_ratio?: string
          caption?: string | null
          created_at?: string
          id?: string
          image_path?: string
          invitation_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "gallery_items_invitation_id_fkey"
            columns: ["invitation_id"]
            isOneToOne: false
            referencedRelation: "invitations"
            referencedColumns: ["id"]
          },
        ]
      }
      gift_accounts: {
        Row: {
          account_name: string
          account_number: string
          created_at: string
          id: string
          invitation_id: string
          logo_path: string | null
          provider_name: string
          provider_type: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          account_name: string
          account_number: string
          created_at?: string
          id?: string
          invitation_id: string
          logo_path?: string | null
          provider_name: string
          provider_type?: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          account_name?: string
          account_number?: string
          created_at?: string
          id?: string
          invitation_id?: string
          logo_path?: string | null
          provider_name?: string
          provider_type?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gift_accounts_invitation_id_fkey"
            columns: ["invitation_id"]
            isOneToOne: false
            referencedRelation: "invitations"
            referencedColumns: ["id"]
          },
        ]
      }
      guests: {
        Row: {
          created_at: string
          display_name: string
          id: string
          invitation_id: string
          notes: string | null
          phone_number: string | null
          category: string | null
          token: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          display_name: string
          id?: string
          invitation_id: string
          notes?: string | null
          phone_number?: string | null
          category?: string | null
          token: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_name?: string
          id?: string
          invitation_id?: string
          notes?: string | null
          phone_number?: string | null
          category?: string | null
          token?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "guests_invitation_id_fkey"
            columns: ["invitation_id"]
            isOneToOne: false
            referencedRelation: "invitations"
            referencedColumns: ["id"]
          },
        ]
      }
      invitation_events: {
        Row: {
          address: string | null
          created_at: string
          end_time: string | null
          event_date: string
          event_type: string | null
          id: string
          invitation_id: string
          livestream_url: string | null
          maps_url: string | null
          sort_order: number
          start_time: string | null
          title: string
          updated_at: string
          venue_name: string | null
        }
        Insert: {
          address?: string | null
          created_at?: string
          end_time?: string | null
          event_date: string
          event_type?: string | null
          id?: string
          invitation_id: string
          livestream_url?: string | null
          maps_url?: string | null
          sort_order?: number
          start_time?: string | null
          title: string
          updated_at?: string
          venue_name?: string | null
        }
        Update: {
          address?: string | null
          created_at?: string
          end_time?: string | null
          event_date?: string
          event_type?: string | null
          id?: string
          invitation_id?: string
          livestream_url?: string | null
          maps_url?: string | null
          sort_order?: number
          start_time?: string | null
          title?: string
          updated_at?: string
          venue_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "invitation_events_invitation_id_fkey"
            columns: ["invitation_id"]
            isOneToOne: false
            referencedRelation: "invitations"
            referencedColumns: ["id"]
          },
        ]
      }
      invitation_people: {
        Row: {
          bio: string | null
          created_at: string
          father_name: string | null
          full_name: string
          id: string
          invitation_id: string
          mother_name: string | null
          nickname: string | null
          photo_path: string | null
          role: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          bio?: string | null
          created_at?: string
          father_name?: string | null
          full_name: string
          id?: string
          invitation_id: string
          mother_name?: string | null
          nickname?: string | null
          photo_path?: string | null
          role: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          bio?: string | null
          created_at?: string
          father_name?: string | null
          full_name?: string
          id?: string
          invitation_id?: string
          mother_name?: string | null
          nickname?: string | null
          photo_path?: string | null
          role?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "invitation_people_invitation_id_fkey"
            columns: ["invitation_id"]
            isOneToOne: false
            referencedRelation: "invitations"
            referencedColumns: ["id"]
          },
        ]
      }
      invitation_stories: {
        Row: {
          created_at: string
          description: string | null
          id: string
          image_path: string | null
          invitation_id: string
          sort_order: number
          story_date: string | null
          title: string
          updated_at: string
          year_label: string | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          image_path?: string | null
          invitation_id: string
          sort_order?: number
          story_date?: string | null
          title: string
          updated_at?: string
          year_label?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          image_path?: string | null
          invitation_id?: string
          sort_order?: number
          story_date?: string | null
          title?: string
          updated_at?: string
          year_label?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "invitation_stories_invitation_id_fkey"
            columns: ["invitation_id"]
            isOneToOne: false
            referencedRelation: "invitations"
            referencedColumns: ["id"]
          },
        ]
      }
      invitations: {
        Row: {
          closing_message: string | null
          cover_image_path: string | null
          created_at: string
          created_by: string | null
          event_date: string | null
          expires_at: string | null
          id: string
          is_demo: boolean
          music_path: string | null
          opening_message: string | null
          opening_quote: string | null
          package_key: string
          published_at: string | null
          settings: Json
          slug: string
          status: string
          theme_id: string
          title: string
          type: string
          updated_at: string
          venue_summary: string | null
        }
        Insert: {
          closing_message?: string | null
          cover_image_path?: string | null
          created_at?: string
          created_by?: string | null
          event_date?: string | null
          expires_at?: string | null
          id?: string
          is_demo?: boolean
          music_path?: string | null
          opening_message?: string | null
          opening_quote?: string | null
          package_key?: string
          published_at?: string | null
          settings?: Json
          slug: string
          status?: string
          theme_id: string
          title: string
          type: string
          updated_at?: string
          venue_summary?: string | null
        }
        Update: {
          closing_message?: string | null
          cover_image_path?: string | null
          created_at?: string
          created_by?: string | null
          event_date?: string | null
          expires_at?: string | null
          id?: string
          is_demo?: boolean
          music_path?: string | null
          opening_message?: string | null
          opening_quote?: string | null
          package_key?: string
          published_at?: string | null
          settings?: Json
          slug?: string
          status?: string
          theme_id?: string
          title?: string
          type?: string
          updated_at?: string
          venue_summary?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "invitations_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invitations_theme_id_fkey"
            columns: ["theme_id"]
            isOneToOne: false
            referencedRelation: "themes"
            referencedColumns: ["id"]
          },
        ]
      }
      invitation_deletion_jobs: {
        Row: {
          invitation_id: string
          slug: string
          created_at: string
          last_error: string | null
        }
        Insert: {
          invitation_id: string
          slug: string
          created_at?: string
          last_error?: string | null
        }
        Update: {
          invitation_id?: string
          slug?: string
          created_at?: string
          last_error?: string | null
        }
        Relationships: []
      }
      package_offers: {
        Row: {
          is_visible: boolean
          package_key: string
          price_idr: number | null
          price_note: string | null
          updated_at: string
        }
        Insert: {
          is_visible?: boolean
          package_key: string
          price_idr?: number | null
          price_note?: string | null
          updated_at?: string
        }
        Update: {
          is_visible?: boolean
          package_key?: string
          price_idr?: number | null
          price_note?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          display_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      rsvps: {
        Row: {
          attendance: string
          created_at: string
          guest_id: string | null
          guest_name: string | null
          id: string
          invitation_id: string
          updated_at: string
          superseded_at: string | null
          request_session_id: string | null
        }
        Insert: {
          attendance: string
          created_at?: string
          guest_id?: string | null
          guest_name?: string | null
          id?: string
          invitation_id: string
          updated_at?: string
          superseded_at?: string | null
          request_session_id?: string | null
        }
        Update: {
          attendance?: string
          created_at?: string
          guest_id?: string | null
          guest_name?: string | null
          id?: string
          invitation_id?: string
          updated_at?: string
          superseded_at?: string | null
          request_session_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "rsvps_guest_id_fkey"
            columns: ["guest_id"]
            isOneToOne: false
            referencedRelation: "guests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rsvps_invitation_id_fkey"
            columns: ["invitation_id"]
            isOneToOne: false
            referencedRelation: "invitations"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          id: boolean
          instagram_url: string | null
          tiktok_url: string | null
          updated_at: string
          whatsapp_message: string
          whatsapp_number: string | null
        }
        Insert: {
          id?: boolean
          instagram_url?: string | null
          tiktok_url?: string | null
          updated_at?: string
          whatsapp_message?: string
          whatsapp_number?: string | null
        }
        Update: {
          id?: boolean
          instagram_url?: string | null
          tiktok_url?: string | null
          updated_at?: string
          whatsapp_message?: string
          whatsapp_number?: string | null
        }
        Relationships: []
      }
      themes: {
        Row: {
          category: string
          created_at: string
          description: string | null
          event_types: string[]
          id: string
          is_active: boolean
          is_listed: boolean
          name: string
          preview_image_path: string | null
          screenshot_paths: string[]
          slug: string
          sort_order: number
          tagline: string | null
          updated_at: string
        }
        Insert: {
          category: string
          created_at?: string
          description?: string | null
          event_types?: string[]
          id?: string
          is_active?: boolean
          is_listed?: boolean
          name: string
          preview_image_path?: string | null
          screenshot_paths?: string[]
          slug: string
          sort_order?: number
          tagline?: string | null
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          event_types?: string[]
          id?: string
          is_active?: boolean
          is_listed?: boolean
          name?: string
          preview_image_path?: string | null
          screenshot_paths?: string[]
          slug?: string
          sort_order?: number
          tagline?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      wishes: {
        Row: {
          created_at: string
          guest_id: string | null
          guest_name: string
          id: string
          invitation_id: string
          is_visible: boolean
          message: string
          request_session_id: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          guest_id?: string | null
          guest_name: string
          id?: string
          invitation_id: string
          is_visible?: boolean
          message: string
          request_session_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          guest_id?: string | null
          guest_name?: string
          id?: string
          invitation_id?: string
          is_visible?: boolean
          message?: string
          request_session_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "wishes_guest_id_fkey"
            columns: ["guest_id"]
            isOneToOne: false
            referencedRelation: "guests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wishes_invitation_id_fkey"
            columns: ["invitation_id"]
            isOneToOne: false
            referencedRelation: "invitations"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      admin_checkout_queue: {
        Row: {
          id: string
          customer_id: string
          customer_name: string
          created_at: string
          template_name: string
          price_idr: number
          verified_amount_idr: number | null
          stage: string
        }
        Relationships: []
      }
    }
    Functions: {
      record_visible_invitation_access: {
        Args: { p_invitation_id: string; p_session_id: string; p_event_type: string }
        Returns: boolean
      }
      get_invitation_access_report: {
        Args: { p_invitation_id: string; p_days?: number }
        Returns: { title: string; day: string; visits: number; browsers: number; cover_opens: number }[]
      }
      get_checkout_csv_context: {
        Args: { p_invitation_id: string }
        Returns: { title: string; can_export_rsvp: boolean }[]
      }
      process_checkout_guest_csv: {
        Args: { p_invitation_id: string; p_rows: Json; p_batch_id?: string; p_approved_lines?: number[] }
        Returns: { review: { line: number; status: "ready" | "conflict" | "duplicate" }[] }
          | { inserted: number; duplicates: number; conflicts_skipped: number }
      }
      export_checkout_csv: {
        Args: {
          p_invitation_id: string
          p_kind: string
          p_search?: string
          p_category?: string | null
          p_attendance?: string | null
          p_source?: string | null
        }
        Returns: ({
          name: string | null
          phone?: string | null
          category?: string | null
          notes?: string | null
          attendance?: string
          source?: string
          updated_at?: string
        })[]
      }
      list_checkout_distribution: {
        Args: { p_invitation_id: string; p_offset?: number }
        Returns: {
          title: string
          slug: string | null
          published_at: string | null
          is_live: boolean
          event_date: string | null
          event_location: string | null
          template: string | null
          guests: {
            id: string
            display_name: string
            phone_number: string | null
            token: string | null
            opened_at: string | null
            sent_at: string | null
            attendance: string | null
          }[]
          rsvp: { attending: number; not_attending: number; unlinked: number }
        }[]
      }
      save_checkout_distribution_template: {
        Args: { p_invitation_id: string; p_template: string | null }
        Returns: undefined
      }
      record_checkout_distribution: {
        Args: { p_invitation_id: string; p_guest_id: string; p_action: string }
        Returns: undefined
      }
      get_checkout_distribution_preview: {
        Args: { p_invitation_id: string; p_guest_id: string }
        Returns: { slug: string; token: string }[]
      }
      submit_public_rsvp: {
        Args: { p_invitation_id: string; p_guest_token: string | null; p_guest_name: string | null; p_attendance: string; p_session_id: string }
        Returns: string | null
      }
      approve_checkout_portal: {
        Args: { p_customer_id: string }
        Returns: boolean
      }
      can_request_checkout_portal_code: {
        Args: { p_email: string }
        Returns: boolean
      }
      claim_checkout_portal: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      list_checkout_portal_orders: {
        Args: { p_offset?: number }
        Returns: {
          order_id: string
          template_name: string
          created_at: string
          invitation_id: string | null
          invitation_title: string | null
          public_slug: string | null
          has_access_analytics: boolean
          stage: string
        }[]
      }
      list_checkout_portal_guests: {
        Args: { p_invitation_id: string; p_search?: string; p_category?: string | null; p_offset?: number }
        Returns: {
          invitation_title: string
          guests: {
            id: string
            display_name: string
            phone_number: string | null
            category: string | null
            notes: string | null
          }[]
        }[]
      }
      save_checkout_portal_guest: {
        Args: {
          p_invitation_id: string
          p_guest_id: string | null
          p_display_name: string
          p_phone_number: string | null
          p_category: string | null
          p_notes: string | null
        }
        Returns: string
      }
      delete_checkout_portal_guest: {
        Args: { p_invitation_id: string; p_guest_id: string }
        Returns: boolean
      }
      archive_old_analytics_events: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      create_checkout_invitation: {
        Args: { p_order_id: string; p_title: string; p_settings: Json }
        Returns: string
      }
      get_admin_checkout_summary: {
        Args: Record<PropertyKey, never>
        Returns: {
          total_orders: number
          awaiting_payment: number
          ready_orders: number
          draft_invitations: number
          published_invitations: number
          closed_invitations: number
          verified_total_idr: number
        }[]
      }
      create_checkout_order: {
        Args: {
          p_submission_id: string
          p_theme_slug: string
          p_event_type: string
          p_full_name: string
          p_email: string
          p_price_idr: number
        }
        Returns: {
          order_id: string
          total_idr: number
          transfer_bank: string
          transfer_account_number: string
          transfer_account_holder: string
        }[]
      }
      get_invitation_analytics_summary: {
        Args: { p_invitation_id: string }
        Returns: {
          total_opens: number
          unique_daily_visitors: number
          cover_opened: number
        }[]
      }
      queue_invitation_deletion: {
        Args: { p_invitation_id: string; p_confirmation_slug: string }
        Returns: string
      }
      verify_checkout_transfer: {
        Args: { p_order_id: string; p_amount_idr: number; p_reference: string }
        Returns: boolean
      }
    }
    Enums: {
      [_ in never]: never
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
