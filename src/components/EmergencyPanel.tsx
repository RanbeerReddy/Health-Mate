import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { AlertCircle, Phone, Ambulance, MapPin } from "lucide-react";

const EmergencyPanel = () => {
  const emergencyContacts = [
    { name: "Emergency Services", number: "112", icon: AlertCircle },
    { name: "Ambulance", number: "102", icon: Ambulance },
    { name: "Police", number: "100", icon: Phone },
    { name: "Fire Brigade", number: "101", icon: AlertCircle },
  ];

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="destructive" size="sm">
          <AlertCircle className="h-4 w-4 mr-2" />
          Emergency
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <AlertCircle className="h-6 w-6" />
            Emergency Contacts
          </DialogTitle>
          <DialogDescription>
            Quick access to emergency services and nearby hospitals
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          {emergencyContacts.map((contact) => {
            const Icon = contact.icon;
            return (
              <a
                key={contact.number}
                href={`tel:${contact.number}`}
                className="flex items-center justify-between p-4 bg-muted rounded-lg hover:bg-muted/80 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-destructive/10 flex items-center justify-center">
                    <Icon className="h-5 w-5 text-destructive" />
                  </div>
                  <div>
                    <p className="font-semibold">{contact.name}</p>
                    <p className="text-sm text-muted-foreground">{contact.number}</p>
                  </div>
                </div>
                <Phone className="h-5 w-5 text-muted-foreground" />
              </a>
            );
          })}

          <Button className="w-full mt-4" variant="outline">
            <MapPin className="h-4 w-4 mr-2" />
            Find Nearest Hospital
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EmergencyPanel;
