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
      demarches: {
        Row: {
          categorie: string
          created_at: string
          deadline: string | null
          id: string
          notes: string | null
          statut: string
          titre: string
          user_id: string
        }
        Insert: {
          categorie: string
          created_at?: string
          deadline?: string | null
          id?: string
          notes?: string | null
          statut?: string
          titre: string
          user_id: string
        }
        Update: {
          categorie?: string
          created_at?: string
          deadline?: string | null
          id?: string
          notes?: string | null
          statut?: string
          titre?: string
          user_id?: string
        }
        Relationships: []
      }
      formations_sauvegardees: {
        Row: {
          formation_id: string
          id: string
          saved_at: string
          user_id: string
        }
        Insert: {
          formation_id: string
          id?: string
          saved_at?: string
          user_id: string
        }
        Update: {
          formation_id?: string
          id?: string
          saved_at?: string
          user_id?: string
        }
        Relationships: []
      }
      metiers_sauvegardes: {
        Row: {
          id: string
          metier_id: string
          saved_at: string
          user_id: string
        }
        Insert: {
          id?: string
          metier_id: string
          saved_at?: string
          user_id: string
        }
        Update: {
          id?: string
          metier_id?: string
          saved_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          lu: boolean
          message: string
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          lu?: boolean
          message: string
          type?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          lu?: boolean
          message?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      parcours_utilisateur: {
        Row: {
          completed_at: string | null
          etape_actuelle: string | null
          id: string
          metier_choisi: string
          metier_label: string | null
          started_at: string
          statut: string
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          etape_actuelle?: string | null
          id?: string
          metier_choisi: string
          metier_label?: string | null
          started_at?: string
          statut?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          etape_actuelle?: string | null
          id?: string
          metier_choisi?: string
          metier_label?: string | null
          started_at?: string
          statut?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          annee_etudes: string | null
          annees_experience: string | null
          avatar_url: string | null
          besoin_travailler: string | null
          created_at: string
          crpe_passe: string | null
          diplome_actuel: string | null
          experience_enfants: string | null
          filiere: string | null
          horizon_projet: string | null
          interet_entrepreneuriat: string | null
          localisation: string | null
          mobilite: string | null
          mode_travail: string[] | null
          name: string | null
          niveau_etudes_pret: string | null
          niveau_scolaire: string | null
          passions: string[] | null
          priorites: string[] | null
          profil_dominant: string[] | null
          projection_5ans: string | null
          revenu_minimum: string | null
          rythme_travail: string | null
          situation: string | null
          situation_familiale: string | null
          specialites: string[] | null
          tolerance_stress: string | null
          updated_at: string
          user_id: string
          vivre_passion: string | null
        }
        Insert: {
          annee_etudes?: string | null
          annees_experience?: string | null
          avatar_url?: string | null
          besoin_travailler?: string | null
          created_at?: string
          crpe_passe?: string | null
          diplome_actuel?: string | null
          experience_enfants?: string | null
          filiere?: string | null
          horizon_projet?: string | null
          interet_entrepreneuriat?: string | null
          localisation?: string | null
          mobilite?: string | null
          mode_travail?: string[] | null
          name?: string | null
          niveau_etudes_pret?: string | null
          niveau_scolaire?: string | null
          passions?: string[] | null
          priorites?: string[] | null
          profil_dominant?: string[] | null
          projection_5ans?: string | null
          revenu_minimum?: string | null
          rythme_travail?: string | null
          situation?: string | null
          situation_familiale?: string | null
          specialites?: string[] | null
          tolerance_stress?: string | null
          updated_at?: string
          user_id: string
          vivre_passion?: string | null
        }
        Update: {
          annee_etudes?: string | null
          annees_experience?: string | null
          avatar_url?: string | null
          besoin_travailler?: string | null
          created_at?: string
          crpe_passe?: string | null
          diplome_actuel?: string | null
          experience_enfants?: string | null
          filiere?: string | null
          horizon_projet?: string | null
          interet_entrepreneuriat?: string | null
          localisation?: string | null
          mobilite?: string | null
          mode_travail?: string[] | null
          name?: string | null
          niveau_etudes_pret?: string | null
          niveau_scolaire?: string | null
          passions?: string[] | null
          priorites?: string[] | null
          profil_dominant?: string[] | null
          projection_5ans?: string | null
          revenu_minimum?: string | null
          rythme_travail?: string | null
          situation?: string | null
          situation_familiale?: string | null
          specialites?: string[] | null
          tolerance_stress?: string | null
          updated_at?: string
          user_id?: string
          vivre_passion?: string | null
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
    Enums: {},
  },
} as const
