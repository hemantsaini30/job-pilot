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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      agent_logs: {
        Row: {
          created_at: string
          id: string
          job_id: string | null
          level: string
          message: string
          run_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          job_id?: string | null
          level?: string
          message: string
          run_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          job_id?: string | null
          level?: string
          message?: string
          run_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_logs_job_id_user_id_fkey"
            columns: ["job_id", "user_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "agent_logs_run_id_user_id_fkey"
            columns: ["run_id", "user_id"]
            isOneToOne: false
            referencedRelation: "agent_runs"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "agent_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_runs: {
        Row: {
          completed_at: string | null
          id: string
          job_title_searched: string
          jobs_found: number
          location_searched: string | null
          started_at: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          id?: string
          job_title_searched: string
          jobs_found?: number
          location_searched?: string | null
          started_at?: string
          status?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          id?: string
          job_title_searched?: string
          jobs_found?: number
          location_searched?: string | null
          started_at?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_runs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      jobs: {
        Row: {
          about_company: string | null
          about_role: string | null
          benefits: string[]
          company: string
          company_research: Json | null
          company_researched_at: string | null
          external_apply_url: string | null
          external_id: string | null
          found_at: string
          id: string
          job_type: string | null
          location: string | null
          match_reason: string | null
          match_score: number | null
          matched_skills: string[]
          missing_skills: string[]
          nice_to_have: string[]
          requirements: string[]
          responsibilities: string[]
          run_id: string | null
          salary: string | null
          source: string
          source_url: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          about_company?: string | null
          about_role?: string | null
          benefits?: string[]
          company: string
          company_research?: Json | null
          company_researched_at?: string | null
          external_apply_url?: string | null
          external_id?: string | null
          found_at?: string
          id?: string
          job_type?: string | null
          location?: string | null
          match_reason?: string | null
          match_score?: number | null
          matched_skills?: string[]
          missing_skills?: string[]
          nice_to_have?: string[]
          requirements?: string[]
          responsibilities?: string[]
          run_id?: string | null
          salary?: string | null
          source: string
          source_url?: string | null
          title: string
          user_id: string
        }
        Update: {
          about_company?: string | null
          about_role?: string | null
          benefits?: string[]
          company?: string
          company_research?: Json | null
          company_researched_at?: string | null
          external_apply_url?: string | null
          external_id?: string | null
          found_at?: string
          id?: string
          job_type?: string | null
          location?: string | null
          match_reason?: string | null
          match_score?: number | null
          matched_skills?: string[]
          missing_skills?: string[]
          nice_to_have?: string[]
          requirements?: string[]
          responsibilities?: string[]
          run_id?: string | null
          salary?: string | null
          source?: string
          source_url?: string | null
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "jobs_run_id_user_id_fkey"
            columns: ["run_id", "user_id"]
            isOneToOne: false
            referencedRelation: "agent_runs"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "jobs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          cover_letter_tone: string | null
          created_at: string
          current_title: string | null
          education: Json | null
          email: string | null
          experience_level: string | null
          full_name: string | null
          id: string
          industries: string[]
          is_complete: boolean
          job_titles_seeking: string[]
          linkedin_url: string | null
          location: string | null
          phone: string | null
          portfolio_url: string | null
          preferred_locations: string[]
          remote_preference: string | null
          resume_pdf_path: string | null
          salary_expectation: string | null
          skills: string[]
          updated_at: string
          work_authorization: string | null
          work_experience: NonNullable<Json>
          years_experience: number | null
        }
        ComputedFields: never
        Insert: {
          cover_letter_tone?: string | null
          created_at?: string
          current_title?: string | null
          education?: Json | null
          email?: string | null
          experience_level?: string | null
          full_name?: string | null
          id: string
          industries?: string[]
          is_complete?: boolean
          job_titles_seeking?: string[]
          linkedin_url?: string | null
          location?: string | null
          phone?: string | null
          portfolio_url?: string | null
          preferred_locations?: string[]
          remote_preference?: string | null
          resume_pdf_path?: string | null
          salary_expectation?: string | null
          skills?: string[]
          updated_at?: string
          work_authorization?: string | null
          work_experience?: NonNullable<Json>
          years_experience?: number | null
        }
        Update: {
          cover_letter_tone?: string | null
          created_at?: string
          current_title?: string | null
          education?: Json | null
          email?: string | null
          experience_level?: string | null
          full_name?: string | null
          id?: string
          industries?: string[]
          is_complete?: boolean
          job_titles_seeking?: string[]
          linkedin_url?: string | null
          location?: string | null
          phone?: string | null
          portfolio_url?: string | null
          preferred_locations?: string[]
          remote_preference?: string | null
          resume_pdf_path?: string | null
          salary_expectation?: string | null
          skills?: string[]
          updated_at?: string
          work_authorization?: string | null
          work_experience?: NonNullable<Json>
          years_experience?: number | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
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
