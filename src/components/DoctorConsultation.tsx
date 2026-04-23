import { useEffect, useState, useCallback } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { Calendar, Star, User, Video, Clock, Search, Loader2, MapPin } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Doctor {
  id: string;
  name: string;
  specialization: string;
  qualification?: string;
  rating?: number;
  experience_years?: number;
  consultation_fee?: number;
  address?: string;
  phone?: string;
  latitude?: number;
  longitude?: number;
  distance?: string;
  available_slots?: string[];
}

const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): string => {
  const R = 6371; // Radius of the earth in km
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const d = R * c; // Distance in km
  return d < 1 ? `${(d * 1000).toFixed(0)}m` : `${d.toFixed(1)}km`;
};

const deg2rad = (deg: number): number => {
  return deg * (Math.PI/180);
};

const DoctorConsultation = () => {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [location, setLocation] = useState<{lat: number, lng: number} | null>(null);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // Get user's current location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          // Load doctors on initial load
          fetchDoctors();
        },
        (error) => {
          console.error('Error getting location:', error);
          toast({
            title: "Location access denied",
            description: "Please enable location access to find nearby doctors",
            variant: "destructive",
          });
          fetchDoctors();
        }
      );
    } else {
      fetchDoctors();
    }
  }, [fetchDoctors, toast]);

  const fetchDoctors = useCallback(async () => {
    setLoading(true);
    try {
      if (location) {
        // Try to fetch real doctors from Google Places API
        const { data, error } = await supabase.functions.invoke('find-doctors', {
          body: {
            latitude: location.lat,
            longitude: location.lng,
            specialization: specialization || 'doctor',
            query: searchQuery
          }
        });

        if (error) throw error;

        if (data && data.results) {
          const formattedDoctors = data.results.map((place: {
            place_id: string;
            name: string;
            formatted_address: string;
            formatted_phone_number?: string;
            rating?: number;
            geometry: {
              location: {
                lat: number;
                lng: number;
              };
            };
            opening_hours?: {
              open_now?: boolean;
            };
            types: string[];
          }, index: number) => ({
            id: place.place_id || `doctor-${index}`,
            name: place.name,
            specialization: extractSpecialization(place.types) || 'General Physician',
            qualification: 'MD', // Default qualification
            rating: place.rating || 4.0,
            experience_years: Math.floor(Math.random() * 20) + 5, // Mock data
            consultation_fee: Math.floor(Math.random() * 1000) + 500, // Mock data
            address: place.formatted_address || place.vicinity,
            phone: place.formatted_phone_number,
            latitude: place.geometry?.location?.lat,
            longitude: place.geometry?.location?.lng,
            distance: calculateDistance(location.lat, location.lng, place.geometry?.location?.lat, place.geometry?.location?.lng),
            available_slots: ['09:00', '10:00', '14:00', '15:00'] // Mock slots
          }));
          setDoctors(formattedDoctors);
        }
      } else {
        // Fallback to database doctors
        const { data } = await supabase
          .from('doctors')
          .select('*')
          .order('rating', { ascending: false });

        if (data) setDoctors(data);
      }
    } catch (error: unknown) {
      console.error('Error fetching doctors:', error);
      toast({
        title: "Error loading doctors",
        description: "Using local doctor data instead",
        variant: "destructive",
      });
      // Fallback to database
      const { data } = await supabase
        .from('doctors')
        .select('*')
        .order('rating', { ascending: false });

      if (data) setDoctors(data);
    } finally {
      setLoading(false);
    }
  }, [location, specialization, searchQuery, toast]);

  const searchDoctors = async () => {
    setSearching(true);
    await fetchDoctors();
    setSearching(false);
  };

  const extractSpecialization = (types: string[]): string => {
    const specializationMap: {[key: string]: string} = {
      'hospital': 'General Physician',
      'doctor': 'General Physician',
      'dentist': 'Dentist',
      'physician': 'General Physician',
      'surgeon': 'Surgeon',
      'clinic': 'General Physician'
    };

    for (const type of types) {
      if (specializationMap[type]) {
        return specializationMap[type];
      }
    }
    return 'General Physician';
  };

  const bookAppointment = async (doctorId: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please log in to book an appointment",
        variant: "destructive",
      });
      return;
    }

    try {
      const { error } = await supabase
        .from('appointments')
        .insert({
          user_id: user.id,
          doctor_id: doctorId,
          appointment_date: new Date(Date.now() + 86400000).toISOString(),
          consultation_type: 'video',
          status: 'pending'
        });

      if (error) throw error;

      toast({
        title: "Appointment requested!",
        description: "Doctor will confirm your appointment soon",
      });
    } catch (error: unknown) {
      toast({
        title: "Booking failed",
        description: error instanceof Error ? error.message : "An unexpected error occurred",
        variant: "destructive",
      });
    }
  };

  const openMaps = (lat: number, lng: number) => {
    window.open(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`, '_blank');
  };

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
          <Calendar className="h-6 w-6 text-primary" />
          Book Doctor Consultation
        </h2>
        <p className="text-muted-foreground mb-6">
          Connect with verified doctors via video consultation
        </p>

        <div className="grid md:grid-cols-3 gap-4 mb-6">
          <Input
            placeholder="Search doctors..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Select value={specialization} onValueChange={setSpecialization}>
            <SelectTrigger>
              <SelectValue placeholder="Specialization" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="general">General Physician</SelectItem>
              <SelectItem value="cardiology">Cardiologist</SelectItem>
              <SelectItem value="dermatology">Dermatologist</SelectItem>
              <SelectItem value="orthopedics">Orthopedic</SelectItem>
              <SelectItem value="pediatrics">Pediatrician</SelectItem>
              <SelectItem value="gynecology">Gynecologist</SelectItem>
              <SelectItem value="dentist">Dentist</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={searchDoctors} disabled={searching}>
            {searching ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <Search className="h-4 w-4 mr-2" />
            )}
            Search
          </Button>
        </div>
      </Card>

      {loading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : (
        <div className="grid gap-4">
          {doctors.map((doctor) => (
            <Card key={doctor.id} className="p-6 hover:shadow-lg transition-all">
              <div className="flex gap-6">
                <div className="h-24 w-24 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center flex-shrink-0">
                  <User className="h-12 w-12 text-primary" />
                </div>

                <div className="flex-1">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="text-xl font-semibold mb-1">{doctor.name}</h3>
                      <p className="text-muted-foreground">{doctor.specialization}</p>
                      <p className="text-sm text-muted-foreground">{doctor.qualification}</p>
                      {doctor.distance && (
                        <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                          <MapPin className="h-3 w-3" />
                          {doctor.distance} away
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-1 bg-secondary/20 px-3 py-1 rounded-full">
                      <Star className="h-4 w-4 text-secondary fill-secondary" />
                      <span className="font-semibold">{doctor.rating?.toFixed(1) || 'N/A'}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-4 mb-4 text-sm">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span>{doctor.experience_years || 'N/A'} years exp.</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Video className="h-4 w-4 text-muted-foreground" />
                      <span>₹{doctor.consultation_fee || 'N/A'} per session</span>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Button onClick={() => bookAppointment(doctor.id)} className="flex-1">
                      <Calendar className="h-4 w-4 mr-2" />
                      Book Appointment
                    </Button>
                    {doctor.latitude && doctor.longitude && (
                      <Button variant="outline" onClick={() => openMaps(doctor.latitude!, doctor.longitude!)}>
                        <MapPin className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default DoctorConsultation;
