// Generated from the live Supabase schema. Regenerate after each migration:
//   npx supabase gen types typescript --project-id hitccompkdwwxhfyeing > src/lib/database.types.ts

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];


export type Database = {
  __InternalSupabase: { PostgrestVersion: "17.1" };
  public: {
    Tables: {
      application_notes: {
        Row: { application_id: string; author_id: string; body: string; created_at: string; id: string };
        Insert: { application_id: string; author_id: string; body: string; created_at?: string; id?: string };
        Update: { application_id?: string; author_id?: string; body?: string; created_at?: string; id?: string };
        Relationships: [
          { foreignKeyName: "application_notes_application_id_fkey"; columns: ["application_id"]; isOneToOne: false; referencedRelation: "applications"; referencedColumns: ["id"] },
          { foreignKeyName: "application_notes_author_id_fkey"; columns: ["author_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
        ];
      };
      applications: {
        Row: {
          cover_note: string | null; created_at: string; cv_path: string | null; id: string; job_id: string;
          seeker_id: string; status: Database["public"]["Enums"]["application_status"]; updated_at: string;
        };
        Insert: {
          cover_note?: string | null; created_at?: string; cv_path?: string | null; id?: string; job_id: string;
          seeker_id: string; status?: Database["public"]["Enums"]["application_status"]; updated_at?: string;
        };
        Update: {
          cover_note?: string | null; created_at?: string; cv_path?: string | null; id?: string; job_id?: string;
          seeker_id?: string; status?: Database["public"]["Enums"]["application_status"]; updated_at?: string;
        };
        Relationships: [
          { foreignKeyName: "applications_job_id_fkey"; columns: ["job_id"]; isOneToOne: false; referencedRelation: "jobs"; referencedColumns: ["id"] },
          { foreignKeyName: "applications_seeker_id_fkey"; columns: ["seeker_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
        ];
      };
      audit_log: {
        Row: { action: string; actor_id: string | null; created_at: string; details: Json | null; id: number; target_id: string | null; target_table: string | null };
        Insert: { action: string; actor_id?: string | null; created_at?: string; details?: Json | null; id?: number; target_id?: string | null; target_table?: string | null };
        Update: { action?: string; actor_id?: string | null; created_at?: string; details?: Json | null; id?: number; target_id?: string | null; target_table?: string | null };
        Relationships: [
          { foreignKeyName: "audit_log_actor_id_fkey"; columns: ["actor_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
        ];
      };
      categories: {
        Row: { id: number; name: string; slug: string };
        Insert: { id?: number; name: string; slug: string };
        Update: { id?: number; name?: string; slug?: string };
        Relationships: [];
      };
      companies: {
        Row: {
          about: string | null; address: string | null; cac_rc_number: string | null; created_at: string; email: string | null;
          id: string; lga_id: number | null; logo_path: string | null; name: string; owner_id: string; phone: string | null;
          rejection_reason: string | null; sector_id: number | null; slug: string;
          verification_status: Database["public"]["Enums"]["verification_status"]; verified_at: string | null; website: string | null;
        };
        Insert: {
          about?: string | null; address?: string | null; cac_rc_number?: string | null; created_at?: string; email?: string | null;
          id?: string; lga_id?: number | null; logo_path?: string | null; name: string; owner_id: string; phone?: string | null;
          rejection_reason?: string | null; sector_id?: number | null; slug: string;
          verification_status?: Database["public"]["Enums"]["verification_status"]; verified_at?: string | null; website?: string | null;
        };
        Update: {
          about?: string | null; address?: string | null; cac_rc_number?: string | null; created_at?: string; email?: string | null;
          id?: string; lga_id?: number | null; logo_path?: string | null; name?: string; owner_id?: string; phone?: string | null;
          rejection_reason?: string | null; sector_id?: number | null; slug?: string;
          verification_status?: Database["public"]["Enums"]["verification_status"]; verified_at?: string | null; website?: string | null;
        };
        Relationships: [
          { foreignKeyName: "companies_lga_id_fkey"; columns: ["lga_id"]; isOneToOne: false; referencedRelation: "lgas"; referencedColumns: ["id"] },
          { foreignKeyName: "companies_owner_id_fkey"; columns: ["owner_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
          { foreignKeyName: "companies_sector_id_fkey"; columns: ["sector_id"]; isOneToOne: false; referencedRelation: "categories"; referencedColumns: ["id"] },
        ];
      };
      credit_ledger: {
        Row: { change: number; company_id: string; created_at: string; id: number; job_id: string | null; order_id: string | null; reason: string };
        Insert: { change: number; company_id: string; created_at?: string; id?: number; job_id?: string | null; order_id?: string | null; reason: string };
        Update: { change?: number; company_id?: string; created_at?: string; id?: number; job_id?: string | null; order_id?: string | null; reason?: string };
        Relationships: [
          { foreignKeyName: "credit_ledger_company_id_fkey"; columns: ["company_id"]; isOneToOne: false; referencedRelation: "companies"; referencedColumns: ["id"] },
          { foreignKeyName: "credit_ledger_job_id_fkey"; columns: ["job_id"]; isOneToOne: false; referencedRelation: "jobs"; referencedColumns: ["id"] },
          { foreignKeyName: "credit_ledger_order_id_fkey"; columns: ["order_id"]; isOneToOne: false; referencedRelation: "orders"; referencedColumns: ["id"] },
        ];
      };
      email_log: {
        Row: { created_at: string; error: string | null; id: number; recipient: string; subject: string };
        Insert: { created_at?: string; error?: string | null; id?: number; recipient: string; subject: string };
        Update: { created_at?: string; error?: string | null; id?: number; recipient?: string; subject?: string };
        Relationships: [];
      };
      jobs: {
        Row: {
          apply_email: string | null; apply_method: Database["public"]["Enums"]["apply_method"]; apply_url: string | null;
          benefits: string | null; category_id: number; company_id: string; created_at: string; deadline: string | null;
          description: string; expires_at: string | null; featured_until: string | null; id: string; is_featured: boolean;
          is_government: boolean; job_type: Database["public"]["Enums"]["job_type"]; lga_id: number; published_at: string | null;
          report_count: number; requirements: string | null; salary_max: number | null; salary_min: number | null; search: unknown;
          show_salary: boolean; slug: string; status: Database["public"]["Enums"]["job_status"]; title: string; town: string | null;
          updated_at: string; work_mode: Database["public"]["Enums"]["work_mode"];
        };
        Insert: {
          apply_email?: string | null; apply_method?: Database["public"]["Enums"]["apply_method"]; apply_url?: string | null;
          benefits?: string | null; category_id: number; company_id: string; created_at?: string; deadline?: string | null;
          description: string; expires_at?: string | null; featured_until?: string | null; id?: string; is_featured?: boolean;
          is_government?: boolean; job_type: Database["public"]["Enums"]["job_type"]; lga_id: number; published_at?: string | null;
          report_count?: number; requirements?: string | null; salary_max?: number | null; salary_min?: number | null; search?: unknown;
          show_salary?: boolean; slug: string; status?: Database["public"]["Enums"]["job_status"]; title: string; town?: string | null;
          updated_at?: string; work_mode?: Database["public"]["Enums"]["work_mode"];
        };
        Update: {
          apply_email?: string | null; apply_method?: Database["public"]["Enums"]["apply_method"]; apply_url?: string | null;
          benefits?: string | null; category_id?: number; company_id?: string; created_at?: string; deadline?: string | null;
          description?: string; expires_at?: string | null; featured_until?: string | null; id?: string; is_featured?: boolean;
          is_government?: boolean; job_type?: Database["public"]["Enums"]["job_type"]; lga_id?: number; published_at?: string | null;
          report_count?: number; requirements?: string | null; salary_max?: number | null; salary_min?: number | null; search?: unknown;
          show_salary?: boolean; slug?: string; status?: Database["public"]["Enums"]["job_status"]; title?: string; town?: string | null;
          updated_at?: string; work_mode?: Database["public"]["Enums"]["work_mode"];
        };
        Relationships: [
          { foreignKeyName: "jobs_category_id_fkey"; columns: ["category_id"]; isOneToOne: false; referencedRelation: "categories"; referencedColumns: ["id"] },
          { foreignKeyName: "jobs_company_id_fkey"; columns: ["company_id"]; isOneToOne: false; referencedRelation: "companies"; referencedColumns: ["id"] },
          { foreignKeyName: "jobs_lga_id_fkey"; columns: ["lga_id"]; isOneToOne: false; referencedRelation: "lgas"; referencedColumns: ["id"] },
        ];
      };
      lgas: {
        Row: { id: number; name: string; slug: string };
        Insert: { id?: number; name: string; slug: string };
        Update: { id?: number; name?: string; slug?: string };
        Relationships: [];
      };
      orders: {
        Row: {
          amount_kobo: number; company_id: string; confirmed_at: string | null; confirmed_by: string | null; created_at: string;
          id: string; plan_id: number; receipt_path: string | null; reference: string; status: Database["public"]["Enums"]["order_status"];
        };
        Insert: {
          amount_kobo: number; company_id: string; confirmed_at?: string | null; confirmed_by?: string | null; created_at?: string;
          id?: string; plan_id: number; receipt_path?: string | null; reference?: string; status?: Database["public"]["Enums"]["order_status"];
        };
        Update: {
          amount_kobo?: number; company_id?: string; confirmed_at?: string | null; confirmed_by?: string | null; created_at?: string;
          id?: string; plan_id?: number; receipt_path?: string | null; reference?: string; status?: Database["public"]["Enums"]["order_status"];
        };
        Relationships: [
          { foreignKeyName: "orders_company_id_fkey"; columns: ["company_id"]; isOneToOne: false; referencedRelation: "companies"; referencedColumns: ["id"] },
          { foreignKeyName: "orders_confirmed_by_fkey"; columns: ["confirmed_by"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
          { foreignKeyName: "orders_plan_id_fkey"; columns: ["plan_id"]; isOneToOne: false; referencedRelation: "plans"; referencedColumns: ["id"] },
        ];
      };
      plans: {
        Row: { active: boolean; credits: number; description: string | null; featured_days: number; id: number; name: string; price_kobo: number; sort_order: number; valid_days: number };
        Insert: { active?: boolean; credits?: number; description?: string | null; featured_days?: number; id?: number; name: string; price_kobo: number; sort_order?: number; valid_days?: number };
        Update: { active?: boolean; credits?: number; description?: string | null; featured_days?: number; id?: number; name?: string; price_kobo?: number; sort_order?: number; valid_days?: number };
        Relationships: [];
      };
      profiles: {
        Row: { created_at: string; email: string | null; full_name: string | null; id: string; lga_id: number | null; phone: string | null; role: Database["public"]["Enums"]["user_role"] };
        Insert: { created_at?: string; email?: string | null; full_name?: string | null; id: string; lga_id?: number | null; phone?: string | null; role?: Database["public"]["Enums"]["user_role"] };
        Update: { created_at?: string; email?: string | null; full_name?: string | null; id?: string; lga_id?: number | null; phone?: string | null; role?: Database["public"]["Enums"]["user_role"] };
        Relationships: [
          { foreignKeyName: "profiles_lga_id_fkey"; columns: ["lga_id"]; isOneToOne: false; referencedRelation: "lgas"; referencedColumns: ["id"] },
        ];
      };
      reports: {
        Row: { created_at: string; id: string; job_id: string; reason: string; reporter_id: string | null; status: Database["public"]["Enums"]["report_status"] };
        Insert: { created_at?: string; id?: string; job_id: string; reason: string; reporter_id?: string | null; status?: Database["public"]["Enums"]["report_status"] };
        Update: { created_at?: string; id?: string; job_id?: string; reason?: string; reporter_id?: string | null; status?: Database["public"]["Enums"]["report_status"] };
        Relationships: [
          { foreignKeyName: "reports_job_id_fkey"; columns: ["job_id"]; isOneToOne: false; referencedRelation: "jobs"; referencedColumns: ["id"] },
          { foreignKeyName: "reports_reporter_id_fkey"; columns: ["reporter_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
        ];
      };
      saved_jobs: {
        Row: { created_at: string; job_id: string; seeker_id: string };
        Insert: { created_at?: string; job_id: string; seeker_id: string };
        Update: { created_at?: string; job_id?: string; seeker_id?: string };
        Relationships: [
          { foreignKeyName: "saved_jobs_job_id_fkey"; columns: ["job_id"]; isOneToOne: false; referencedRelation: "jobs"; referencedColumns: ["id"] },
          { foreignKeyName: "saved_jobs_seeker_id_fkey"; columns: ["seeker_id"]; isOneToOne: false; referencedRelation: "profiles"; referencedColumns: ["id"] },
        ];
      };
      seeker_profiles: {
        Row: {
          alerts_opt_in: boolean; bio: string | null; cv_path: string | null; education: Json; experience: Json; headline: string | null;
          preferred_lga_ids: number[]; skills: string[]; updated_at: string; user_id: string;
        };
        Insert: {
          alerts_opt_in?: boolean; bio?: string | null; cv_path?: string | null; education?: Json; experience?: Json; headline?: string | null;
          preferred_lga_ids?: number[]; skills?: string[]; updated_at?: string; user_id: string;
        };
        Update: {
          alerts_opt_in?: boolean; bio?: string | null; cv_path?: string | null; education?: Json; experience?: Json; headline?: string | null;
          preferred_lga_ids?: number[]; skills?: string[]; updated_at?: string; user_id?: string;
        };
        Relationships: [
          { foreignKeyName: "seeker_profiles_user_id_fkey"; columns: ["user_id"]; isOneToOne: true; referencedRelation: "profiles"; referencedColumns: ["id"] },
        ];
      };
      tips: {
        Row: { body: string; cover_path: string | null; created_at: string; excerpt: string | null; id: string; published_at: string | null; slug: string; title: string };
        Insert: { body: string; cover_path?: string | null; created_at?: string; excerpt?: string | null; id?: string; published_at?: string | null; slug: string; title: string };
        Update: { body?: string; cover_path?: string | null; created_at?: string; excerpt?: string | null; id?: string; published_at?: string | null; slug?: string; title?: string };
        Relationships: [];
      };
    };
    Views: {
      company_credit_balance: {
        Row: { balance: number | null; company_id: string | null };
        Relationships: [
          { foreignKeyName: "credit_ledger_company_id_fkey"; columns: ["company_id"]; isOneToOne: false; referencedRelation: "companies"; referencedColumns: ["id"] },
        ];
      };
    };
    Functions: { [_ in never]: never };
    Enums: {
      application_status: "applied" | "viewed" | "shortlisted" | "interview" | "offered" | "rejected" | "withdrawn";
      apply_method: "on_site" | "email" | "external_link";
      job_status: "draft" | "pending_review" | "published" | "closed" | "rejected" | "expired";
      job_type: "full_time" | "part_time" | "contract" | "internship" | "nysc" | "temporary";
      order_status: "awaiting_payment" | "awaiting_confirmation" | "paid" | "cancelled";
      report_status: "open" | "dismissed" | "actioned";
      user_role: "seeker" | "employer" | "admin";
      verification_status: "pending" | "verified" | "rejected";
      work_mode: "onsite" | "remote" | "hybrid";
    };
    CompositeTypes: { [_ in never]: never };
  };
};

type PublicSchema = Database["public"];
export type Tables<T extends keyof (PublicSchema["Tables"] & PublicSchema["Views"])> =
  (PublicSchema["Tables"] & PublicSchema["Views"])[T] extends { Row: infer R } ? R : never;
export type TablesInsert<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Insert"];
export type TablesUpdate<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Update"];
export type Enums<T extends keyof PublicSchema["Enums"]> = PublicSchema["Enums"][T];
