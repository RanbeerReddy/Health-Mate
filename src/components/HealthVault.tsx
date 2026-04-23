import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { Shield, Plus, FileText, Trash2, Search, Upload, Download, Eye } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface HealthRecord {
  id: string;
  title: string;
  content: string;
  category: string;
  created_at: string;
  file_url?: string;
  tags?: string[];
}

const HealthVault = () => {
  const [records, setRecords] = useState<HealthRecord[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    fetchRecords();
  }, []);

  const fetchRecords = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from('health_records')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    
    if (data) setRecords(data);
  };

  const addRecord = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase
      .from('health_records')
      .insert({
        user_id: user.id,
        title,
        content,
        category
      });

    if (error) {
      toast({
        title: "Failed to save",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Record saved!",
        description: "Your health record has been securely stored",
      });
      setTitle("");
      setContent("");
      setCategory("");
      fetchRecords();
    }
  };

  const deleteRecord = async (id: string) => {
    const { error } = await supabase
      .from('health_records')
      .delete()
      .eq('id', id);

    if (error) {
      toast({
        title: "Failed to delete",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Record deleted",
        description: "Health record removed successfully",
      });
      fetchRecords();
    }
  };

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Shield className="h-6 w-6 text-primary" />
            Health Vault
          </h2>
          <Dialog>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Record
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Health Record</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Title</Label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Blood Test Results"
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label>Category</Label>
                  <Input
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="e.g., Lab Reports"
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label>Details</Label>
                  <Textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Enter detailed information..."
                    rows={4}
                    className="mt-2"
                  />
                </div>
                <Button onClick={addRecord} className="w-full">
                  Save Record
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
        <p className="text-muted-foreground">
          Your private health records are encrypted and secure
        </p>
      </Card>

      <div className="grid gap-4">
        {records.map((record) => (
          <Card key={record.id} className="p-6">
            <div className="flex justify-between items-start">
              <div className="flex gap-4 flex-1">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <FileText className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold mb-1">{record.title}</h3>
                  <p className="text-sm text-muted-foreground mb-2">{record.category}</p>
                  <p className="text-sm">{record.content}</p>
                  <p className="text-xs text-muted-foreground mt-2">
                    {new Date(record.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => deleteRecord(record.id)}
                className="text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default HealthVault;
