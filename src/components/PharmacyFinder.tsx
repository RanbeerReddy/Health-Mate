import { useEffect, useState, useCallback } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { MapPin, Phone, Clock, Star, Navigation, Search, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Pharmacy {
  id: string;
  name: string;
  address: string;
  phone?: string;
  rating?: number;
  working_hours?: string;
  latitude?: number;
  longitude?: number;
  distance?: string;
  is_open?: boolean;
}

interface Pharmacy {
  id: string;
  name: string;
  address: string;
  phone?: string;
  rating?: number;
  working_hours?: string;
  latitude?: number;
  longitude?: number;
  distance?: string;
  is_open?: boolean;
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

const PharmacyFinder = () => {
  const [pharmacies, setPharmacies] = useState<Pharmacy[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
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
          // Load nearby pharmacies on initial load
          fetchNearbyPharmacies(position.coords.latitude, position.coords.longitude);
        },
        (error) => {
          console.error('Error getting location:', error);
          toast({
            title: "Location access denied",
            description: "Please enable location access to find nearby pharmacies",
            variant: "destructive",
          });
          // Fallback to database pharmacies
          fetchPharmacies();
        }
      );
    } else {
      fetchPharmacies();
    }
  }, [fetchNearbyPharmacies, toast]);

  const fetchPharmacies = async () => {
    const { data } = await supabase
      .from('pharmacies')
      .select('*')
      .order('rating', { ascending: false });
    
    if (data) setPharmacies(data);
  };

  const fetchNearbyPharmacies = useCallback(async (lat: number, lng: number) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('find-pharmacies', {
        body: { latitude: lat, longitude: lng, query: searchQuery || 'pharmacy' }
      });

      if (error) throw error;

      if (data && data.results) {
        const formattedPharmacies = data.results.map((place: {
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
        }, index: number) => ({
          id: place.place_id || `pharmacy-${index}`,
          name: place.name,
          address: place.formatted_address || place.vicinity,
          phone: place.formatted_phone_number,
          rating: place.rating,
          working_hours: place.opening_hours?.open_now ? 'Currently Open' : 'Closed',
          latitude: place.geometry?.location?.lat,
          longitude: place.geometry?.location?.lng,
          distance: calculateDistance(lat, lng, place.geometry?.location?.lat, place.geometry?.location?.lng),
          is_open: place.opening_hours?.open_now
        }));
        setPharmacies(formattedPharmacies);
      }
    } catch (error: unknown) {
      console.error('Error fetching pharmacies:', error);
      toast({
        title: "Error loading pharmacies",
        description: "Using local pharmacy data instead",
        variant: "destructive",
      });
      fetchPharmacies();
    } finally {
      setLoading(false);
    }
  }, [searchQuery, toast]);

  const searchPharmacies = async () => {
    if (!location) {
      toast({
        title: "Location required",
        description: "Please enable location access to search pharmacies",
        variant: "destructive",
      });
      return;
    }

    setSearching(true);
    await fetchNearbyPharmacies(location.lat, location.lng);
    setSearching(false);
  };

  const openMaps = (lat: number, lng: number) => {
    window.open(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`, '_blank');
  };

  const checkStock = async (pharmacyId: string) => {
    // This would integrate with pharmacy inventory API
    toast({
      title: "Feature coming soon",
      description: "Stock checking will be available soon",
    });
  };

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <MapPin className="h-6 w-6 text-primary" />
          Find Nearby Pharmacies
        </h2>
        <div className="flex gap-3 mb-4">
          <Input
            placeholder="Search medicines or pharmacy..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1"
          />
          <Button onClick={searchPharmacies} disabled={searching || !location}>
            {searching ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
          </Button>
        </div>
        {location && (
          <p className="text-sm text-muted-foreground">
            Showing pharmacies near your location
          </p>
        )}
      </Card>

      {loading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : (
        <div className="grid gap-4">
          {pharmacies.map((pharmacy) => (
            <Card key={pharmacy.id} className="p-6 hover:shadow-lg transition-all">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-semibold mb-2">{pharmacy.name}</h3>
                  <p className="text-muted-foreground flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    {pharmacy.address}
                  </p>
                  {pharmacy.distance && (
                    <p className="text-sm text-muted-foreground mt-1">
                      Distance: {pharmacy.distance}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-1 bg-secondary/20 px-3 py-1 rounded-full">
                  <Star className="h-4 w-4 text-secondary fill-secondary" />
                  <span className="font-semibold">{pharmacy.rating || 'N/A'}</span>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4 mb-4">
                {pharmacy.phone && (
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span>{pharmacy.phone}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className={pharmacy.is_open ? 'text-green-600' : 'text-red-600'}>
                    {pharmacy.working_hours || 'Hours not available'}
                  </span>
                </div>
              </div>

              <div className="flex gap-3">
                {pharmacy.latitude && pharmacy.longitude && (
                  <Button 
                    onClick={() => openMaps(pharmacy.latitude!, pharmacy.longitude!)}
                    className="flex-1"
                  >
                    <Navigation className="h-4 w-4 mr-2" />
                    Get Directions
                  </Button>
                )}
                <Button variant="outline" onClick={() => checkStock(pharmacy.id)}>
                  Check Stock
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default PharmacyFinder;
