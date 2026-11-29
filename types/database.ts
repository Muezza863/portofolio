export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      admin_users: {
        Row: {
          user_id: string;
          created_at: string;
        };
        Insert: {
          user_id: string;
          created_at?: string;
        };
        Update: {
          user_id?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          singleton: boolean;
          full_name: string;
          headline: string | null;
          bio: string | null;
          avatar_url: string | null;
          cv_pdf_url: string | null;
          contact_email: string | null;
          open_to_work: boolean;
          social_links: Record<string, string>;
          updated_at: string;
        };
        Insert: {
          id?: string;
          singleton?: boolean;
          full_name: string;
          headline?: string | null;
          bio?: string | null;
          avatar_url?: string | null;
          cv_pdf_url?: string | null;
          contact_email?: string | null;
          open_to_work?: boolean;
          social_links?: Record<string, string>;
          updated_at?: string;
        };
        Update: {
          id?: string;
          singleton?: boolean;
          full_name?: string;
          headline?: string | null;
          bio?: string | null;
          avatar_url?: string | null;
          cv_pdf_url?: string | null;
          contact_email?: string | null;
          open_to_work?: boolean;
          social_links?: Record<string, string>;
          updated_at?: string;
        };
        Relationships: [];
      };
      projects: {
        Row: {
          id: string;
          title: string;
          slug: string;
          summary: string | null;
          content: string | null;
          category: string | null;
          category_key: string;
          tech_stack: string[];
          thumbnail_url: string | null;
          gallery_urls: string[];
          pdf_url: string | null;
          demo_url: string | null;
          repo_url: string | null;
          is_featured: boolean;
          sort_order: number;
          status: "draft" | "published";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          slug: string;
          summary?: string | null;
          content?: string | null;
          category?: string | null;
          tech_stack?: string[];
          thumbnail_url?: string | null;
          gallery_urls?: string[];
          pdf_url?: string | null;
          demo_url?: string | null;
          repo_url?: string | null;
          is_featured?: boolean;
          sort_order?: number;
          status?: "draft" | "published";
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          slug?: string;
          summary?: string | null;
          content?: string | null;
          category?: string | null;
          tech_stack?: string[];
          thumbnail_url?: string | null;
          gallery_urls?: string[];
          pdf_url?: string | null;
          demo_url?: string | null;
          repo_url?: string | null;
          is_featured?: boolean;
          sort_order?: number;
          status?: "draft" | "published";
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      is_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Project = Database["public"]["Tables"]["projects"]["Row"];
export type AdminUser = Database["public"]["Tables"]["admin_users"]["Row"];
