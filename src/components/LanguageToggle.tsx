import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Globe } from "lucide-react";

const LanguageToggle = () => {
  const [language, setLanguage] = useState("en");

  const toggleLanguage = () => {
    setLanguage(language === "en" ? "hi" : "en");
  };

  return (
    <Button variant="outline" size="sm" onClick={toggleLanguage}>
      <Globe className="h-4 w-4 mr-2" />
      {language === "en" ? "English" : "हिंदी"}
    </Button>
  );
};

export default LanguageToggle;
