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
      demo_login_challenges: {
        Row: {
          attempts: number
          code_hash: string
          consumed: boolean
          created_at: string
          expires_at: string
          full_name: string
          id: string
          phone: string
          secret_hash: string
        }
        Insert: {
          attempts?: number
          code_hash: string
          consumed?: boolean
          created_at?: string
          expires_at: string
          full_name: string
          id: string
          phone: string
          secret_hash: string
        }
        Update: {
          attempts?: number
          code_hash?: string
          consumed?: boolean
          created_at?: string
          expires_at?: string
          full_name?: string
          id?: string
          phone?: string
          secret_hash?: string
        }
        Relationships: []
      }
      demo_payments: {
        Row: {
          amount_paise: number
          created_at: string
          name: string
          reference: string
          token_hash: string
          upi_id: string
        }
        Insert: {
          amount_paise: number
          created_at?: string
          name: string
          reference: string
          token_hash: string
          upi_id: string
        }
        Update: {
          amount_paise?: number
          created_at?: string
          name?: string
          reference?: string
          token_hash?: string
          upi_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "demo_payments_token_hash_fkey"
            columns: ["token_hash"]
            isOneToOne: false
            referencedRelation: "demo_wallets"
            referencedColumns: ["token_hash"]
          },
        ]
      }
      demo_wallets: {
        Row: {
          balance_paise: number
          token_hash: string
        }
        Insert: {
          balance_paise?: number
          token_hash: string
        }
        Update: {
          balance_paise?: number
          token_hash?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          balance: number
          full_name: string
          id: string
          phone: string
          pin_hash: string | null
        }
        Insert: {
          balance?: number
          full_name: string
          id: string
          phone: string
          pin_hash?: string | null
        }
        Update: {
          balance?: number
          full_name?: string
          id?: string
          phone?: string
          pin_hash?: string | null
        }
        Relationships: []
      }
      transactions: {
        Row: {
          amount: number
          completed_at: string | null
          created_at: string
          id: string
          note: string
          otp_code: string | null
          receiver_address: string
          receiver_id: string | null
          receiver_name: string
          sender_id: string
          sender_name: string
          status: Database["public"]["Enums"]["payment_status"]
        }
        Insert: {
          amount: number
          completed_at?: string | null
          created_at?: string
          id?: string
          note?: string
          otp_code?: string | null
          receiver_address?: string
          receiver_id?: string | null
          receiver_name?: string
          sender_id: string
          sender_name?: string
          status?: Database["public"]["Enums"]["payment_status"]
        }
        Update: {
          amount?: number
          completed_at?: string | null
          created_at?: string
          id?: string
          note?: string
          otp_code?: string | null
          receiver_address?: string
          receiver_id?: string | null
          receiver_name?: string
          sender_id?: string
          sender_name?: string
          status?: Database["public"]["Enums"]["payment_status"]
        }
        Relationships: [
          {
            foreignKeyName: "transactions_receiver_id_fkey"
            columns: ["receiver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      consume_demo_challenge: {
        Args: {
          capability_hash: string
          challenge_id: string
          otp_hash: string
        }
        Returns: Json
      }
      issue_demo_challenge: {
        Args: {
          capability_hash: string
          challenge_id: string
          demo_name: string
          demo_phone: string
          otp_hash: string
        }
        Returns: undefined
      }
      pay_demo_wallet: {
        Args: {
          paise: number
          payee_name: string
          payee_upi: string
          payment_reference: string
          wallet_token: string
        }
        Returns: Json
      }
      read_demo_wallet: { Args: { wallet_token: string }; Returns: Json }
      transfer_demo: {
        Args: {
          amount_paise: number
          payment_note: string
          recipient_address: string
          requested_name: string
          transaction_id: string
        }
        Returns: Json
      }
    }
    Enums: {
      payment_status: "pending" | "completed" | "declined" | "expired"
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
      payment_status: ["pending", "completed", "declined", "expired"],
    },
  },
} as const
