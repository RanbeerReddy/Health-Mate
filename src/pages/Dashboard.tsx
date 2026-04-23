import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Heart, LogOut, User, Activity, MapPin, Calendar, Shield, Gift, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import SymptomReporter from "@/components/SymptomReporter";
import PharmacyFinder from "@/components/PharmacyFinder";
import DoctorConsultation from "@/components/DoctorConsultation";
import HealthVault from "@/components/HealthVault";
import RewardsPanel from "@/components/RewardsPanel";
import EmergencyPanel from "@/components/EmergencyPanel";
import LanguageToggle from "@/components/LanguageToggle";

interface User {
  id: string;
  email?: string;
  full_name?: string;
}

const Dashboard = () => {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState("symptoms");
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate("/auth");
      } else {
        setUser(session.user);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session) {
        navigate("/auth");
      } else {
        setUser(session.user);
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast({
      title: "Logged out successfully",
      description: "See you soon!",
    });
    navigate("/");
  };

  if (!user) return null;

  const tabs = [
    { id: "symptoms", label: "Report Symptoms", icon: Activity },
    { id: "pharmacy", label: "Find Pharmacy", icon: MapPin },
    { id: "consult", label: "Book Doctor", icon: Calendar },
    { id: "vault", label: "Health Vault", icon: Shield },
    { id: "rewards", label: "Rewards", icon: Gift },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Top Navigation */}
      <nav className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Heart className="h-8 w-8 text-primary" />
              <span className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                L-HIM
              </span>
            </div>
            <div className="flex items-center gap-4">
              <LanguageToggle />
              <EmergencyPanel />
              <Button variant="outline" size="icon" onClick={() => navigate("/profile")}>
                <User className="h-5 w-5" />
              </Button>
              <Button variant="outline" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Tab Navigation */}
        <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <Button
                key={tab.id}
                variant={activeTab === tab.id ? "default" : "outline"}
                onClick={() => setActiveTab(tab.id)}
                className="flex-shrink-0"
              >
                <Icon className="h-4 w-4 mr-2" />
                {tab.label}
              </Button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="animate-in fade-in-50 duration-500">
          {activeTab === "symptoms" && <SymptomReporter />}
          {activeTab === "pharmacy" && <PharmacyFinder />}
          {activeTab === "consult" && <DoctorConsultation />}
          {activeTab === "vault" && <HealthVault />}
          {activeTab === "rewards" && <RewardsPanel />}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
