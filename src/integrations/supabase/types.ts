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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      coupons: {
        Row: {
          active: boolean
          code: string
          expires_at: string | null
          kind: string
          min_order: number
          value: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          code: string
          expires_at?: string | null
          kind: string
          min_order?: number
          value: number
        }
        Update: {
          active?: boolean
          code?: string
          expires_at?: string | null
          kind?: string
          min_order?: number
          value?: number
        }
        Relationships: []
      }
      crm_channels: {
        Row: {
          commission_percent: number
          delivery_cost: number
          id: string
        }
        ComputedFields: never
        Insert: {
          commission_percent: number
          delivery_cost?: number
          id: string
        }
        Update: {
          commission_percent?: number
          delivery_cost?: number
          id?: string
        }
        Relationships: []
      }
      crm_expenses: {
        Row: {
          amount: number
          category: string
          created_at: string
          expense_date: string
          id: string
          note: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          category: string
          created_at?: string
          expense_date: string
          id?: string
          note?: string
        }
        Update: {
          amount?: number
          category?: string
          created_at?: string
          expense_date?: string
          id?: string
          note?: string
        }
        Relationships: []
      }
      crm_menu_items: {
        Row: {
          carbs: number
          category: string
          estimated: boolean
          fat: number
          id: string
          ingredient_cost: number
          kcal: number
          name: string
          packing_cost: number
          price: number
          protein: number
        }
        ComputedFields: never
        Insert: {
          carbs?: number
          category: string
          estimated?: boolean
          fat?: number
          id: string
          ingredient_cost: number
          kcal?: number
          name: string
          packing_cost: number
          price: number
          protein?: number
        }
        Update: {
          carbs?: number
          category?: string
          estimated?: boolean
          fat?: number
          id?: string
          ingredient_cost?: number
          kcal?: number
          name?: string
          packing_cost?: number
          price?: number
          protein?: number
        }
        Relationships: []
      }
      crm_sales: {
        Row: {
          actual_payout: boolean
          channel: string
          commission: number
          created_at: string
          customer_name: string
          delivery_charged: number
          delivery_cost: number
          discount: number
          food_packing_cost: number
          id: string
          items: NonNullable<Json>
          note: string
          payout: number
          phone: string
          profit: number
          reference: string
          sale_date: string
          subtotal: number
        }
        ComputedFields: never
        Insert: {
          actual_payout?: boolean
          channel: string
          commission: number
          created_at?: string
          customer_name?: string
          delivery_charged?: number
          delivery_cost: number
          discount?: number
          food_packing_cost: number
          id?: string
          items?: NonNullable<Json>
          note?: string
          payout: number
          phone?: string
          profit: number
          reference: string
          sale_date: string
          subtotal: number
        }
        Update: {
          actual_payout?: boolean
          channel?: string
          commission?: number
          created_at?: string
          customer_name?: string
          delivery_charged?: number
          delivery_cost?: number
          discount?: number
          food_packing_cost?: number
          id?: string
          items?: NonNullable<Json>
          note?: string
          payout?: number
          phone?: string
          profit?: number
          reference?: string
          sale_date?: string
          subtotal?: number
        }
        Relationships: [
          {
            foreignKeyName: "crm_sales_channel_fkey"
            columns: ["channel"]
            isOneToOne: false
            referencedRelation: "crm_channels"
            referencedColumns: ["id"]
          },
        ]
      }
      menu_items: {
        Row: {
          active: boolean
          carbs: number | null
          category: string
          description: string
          fat: number | null
          id: string
          image: string
          kcal: number | null
          name: string
          options: string[]
          price: number
          protein: number | null
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          carbs?: number | null
          category: string
          description?: string
          fat?: number | null
          id: string
          image?: string
          kcal?: number | null
          name: string
          options?: string[]
          price: number
          protein?: number | null
          sort_order?: number
        }
        Update: {
          active?: boolean
          carbs?: number | null
          category?: string
          description?: string
          fat?: number | null
          id?: string
          image?: string
          kcal?: number | null
          name?: string
          options?: string[]
          price?: number
          protein?: number | null
          sort_order?: number
        }
        Relationships: []
      }
      orders: {
        Row: {
          address: string
          ai_issues: string[]
          ai_status: string
          ai_summary: string | null
          app_order_id: string | null
          app_order_number: string | null
          app_sync_error: string | null
          app_synced_at: string | null
          cgst: number | null
          confirmed_at: string | null
          coupon_code: string | null
          created_at: string
          customer_id: string | null
          customer_name: string
          delivery_area: string | null
          discount: number
          id: string
          items: NonNullable<Json>
          needs_attention: boolean
          note: string
          order_status: string
          payment_link_id: string | null
          payment_link_url: string | null
          payment_method: string
          payment_status: string
          phone: string
          razorpay_order_id: string | null
          razorpay_payment_id: string | null
          refund_needed: boolean
          service_charge: number
          sgst: number | null
          source: string
          staff_confirmed: boolean
          staff_note: string | null
          subtotal: number | null
          total: number
        }
        ComputedFields: never
        Insert: {
          address: string
          ai_issues?: string[]
          ai_status?: string
          ai_summary?: string | null
          app_order_id?: string | null
          app_order_number?: string | null
          app_sync_error?: string | null
          app_synced_at?: string | null
          cgst?: number | null
          confirmed_at?: string | null
          coupon_code?: string | null
          created_at?: string
          customer_id?: string | null
          customer_name: string
          delivery_area?: string | null
          discount?: number
          id?: string
          items?: NonNullable<Json>
          needs_attention?: boolean
          note?: string
          order_status?: string
          payment_link_id?: string | null
          payment_link_url?: string | null
          payment_method?: string
          payment_status?: string
          phone: string
          razorpay_order_id?: string | null
          razorpay_payment_id?: string | null
          refund_needed?: boolean
          service_charge?: number
          sgst?: number | null
          source?: string
          staff_confirmed?: boolean
          staff_note?: string | null
          subtotal?: number | null
          total?: number
        }
        Update: {
          address?: string
          ai_issues?: string[]
          ai_status?: string
          ai_summary?: string | null
          app_order_id?: string | null
          app_order_number?: string | null
          app_sync_error?: string | null
          app_synced_at?: string | null
          cgst?: number | null
          confirmed_at?: string | null
          coupon_code?: string | null
          created_at?: string
          customer_id?: string | null
          customer_name?: string
          delivery_area?: string | null
          discount?: number
          id?: string
          items?: NonNullable<Json>
          needs_attention?: boolean
          note?: string
          order_status?: string
          payment_link_id?: string | null
          payment_link_url?: string | null
          payment_method?: string
          payment_status?: string
          phone?: string
          razorpay_order_id?: string | null
          razorpay_payment_id?: string | null
          refund_needed?: boolean
          service_charge?: number
          sgst?: number | null
          source?: string
          staff_confirmed?: boolean
          staff_note?: string | null
          subtotal?: number | null
          total?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          id: string
          username: string
        }
        ComputedFields: never
        Insert: {
          id: string
          username: string
        }
        Update: {
          id?: string
          username?: string
        }
        Relationships: []
      }
      store_settings: {
        Row: {
          id: number
          service_charge: number
        }
        ComputedFields: never
        Insert: {
          id: number
          service_charge?: number
        }
        Update: {
          id?: number
          service_charge?: number
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      crm_report: {
        Args: { date_from: string; date_to: string }
        Returns: Json
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin"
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
    Enums: {
      app_role: ["admin"],
    },
  },
} as const
