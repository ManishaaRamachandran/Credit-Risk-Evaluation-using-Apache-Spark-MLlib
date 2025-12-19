import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import type { Database } from "@/integrations/supabase/types";

type AppRole = Database["public"]["Enums"]["app_role"];

interface UserProfile {
  id: string;
  user_id: string;
  full_name: string;
  created_at: string;
  updated_at: string;
}

export const useUserRole = () => {
  const { user } = useAuth();
  const [role, setRole] = useState<AppRole | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setRole(null);
      setProfile(null);
      setLoading(false);
      return;
    }

    const fetchUserData = async () => {
      setLoading(true);
      
      // Fetch role
      const { data: roleData } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .maybeSingle();
      
      if (roleData) {
        setRole(roleData.role);
      }

      // Fetch profile
      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();
      
      if (profileData) {
        setProfile(profileData);
      }

      setLoading(false);
    };

    fetchUserData();
  }, [user]);

  const updateProfile = async (fullName: string) => {
    if (!user) return { error: new Error("Not authenticated") };

    const { error } = await supabase
      .from("profiles")
      .upsert({ 
        user_id: user.id, 
        full_name: fullName,
        updated_at: new Date().toISOString()
      }, { onConflict: "user_id" });

    if (!error && profile) {
      setProfile({ ...profile, full_name: fullName });
    }

    return { error };
  };

  const isAdmin = role === "admin";
  const isRiskManager = role === "risk_manager";
  const isCreditOfficer = role === "credit_officer";
  const isDataAnalyst = role === "data_analyst";

  // Feature access based on roles
  const canAccessBatchProcessing = isAdmin || isRiskManager || isDataAnalyst;
  const canAccessSparkMonitor = isAdmin || isDataAnalyst;
  const canAccessModelInfo = isAdmin || isRiskManager || isDataAnalyst;
  const canAccessAnalytics = true; // All authenticated users
  const canMakePredictions = true; // All authenticated users

  return {
    role,
    profile,
    loading,
    updateProfile,
    isAdmin,
    isRiskManager,
    isCreditOfficer,
    isDataAnalyst,
    canAccessBatchProcessing,
    canAccessSparkMonitor,
    canAccessModelInfo,
    canAccessAnalytics,
    canMakePredictions
  };
};
