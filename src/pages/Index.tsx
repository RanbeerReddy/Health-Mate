import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Heart, Shield, Stethoscope, Zap, Globe, Award } from "lucide-react";
import doctorHero from "@/assets/doctor-hero.jpg";

const Index = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: Stethoscope,
      title: "AI Health Analysis",
      description: "Get instant symptom analysis powered by advanced AI technology"
    },
    {
      icon: Shield,
      title: "Privacy Vault",
      description: "Your health data is encrypted and completely secure"
    },
    {
      icon: Zap,
      title: "Emergency Access",
      description: "Quick access to hospitals, ambulances, and helplines"
    },
    {
      icon: Heart,
      title: "Teleconsultation",
      description: "Book appointments with verified doctors online"
    },
    {
      icon: Globe,
      title: "Multi-language",
      description: "Available in English and Hindi for your convenience"
    },
    {
      icon: Award,
      title: "Health Rewards",
      description: "Earn points for preventive care and get pharmacy discounts"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border bg-card/50 backdrop-blur-sm fixed top-0 left-0 right-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              L-HIM
            </span>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => navigate("/auth")}>
              Login
            </Button>
            <Button onClick={() => navigate("/auth")}>
              Get Started
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="container mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <h1 className="text-5xl lg:text-6xl font-bold leading-tight">
                Your Personal
                <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent block">
                  Health Intelligence
                </span>
                Partner
              </h1>
              <p className="text-xl text-muted-foreground">
                Get instant AI-powered health analysis, find nearby pharmacies, 
                consult doctors online, and take charge of your wellbeing - all in one place.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button size="lg" onClick={() => navigate("/auth")} className="text-lg">
                  Start Free Today
                </Button>
                <Button size="lg" variant="outline" onClick={() => navigate("/dashboard")}>
                  View Demo
                </Button>
              </div>
              <div className="flex items-center gap-8 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-secondary" />
                  <span>100% Secure</span>
                </div>
                <div className="flex items-center gap-2">
                  <Heart className="h-5 w-5 text-destructive" />
                  <span>50K+ Users</span>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 via-secondary/20 to-accent/20 blur-3xl rounded-full"></div>
              <img 
                src={doctorHero} 
                alt="AI Doctor Assistant" 
                className="relative rounded-3xl shadow-2xl border border-border"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Everything You Need for Better Health</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Comprehensive healthcare features designed to make health management simple and accessible
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index}
                className="bg-card p-8 rounded-2xl border border-border hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
              >
                <div className="h-14 w-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6">
                  <feature.icon className="h-7 w-7 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="bg-gradient-to-r from-primary via-secondary to-accent rounded-3xl p-12 text-center text-white">
            <h2 className="text-4xl font-bold mb-4">Ready to Take Control of Your Health?</h2>
            <p className="text-xl mb-8 opacity-90">
              Join thousands of users who trust L-HIM for their healthcare needs
            </p>
            <Button 
              size="lg" 
              variant="secondary"
              onClick={() => navigate("/auth")}
              className="text-lg"
            >
              Get Started Now - It's Free
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 bg-card">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>&copy; 2025 L-HIM - Localised Health Intelligence Model. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
