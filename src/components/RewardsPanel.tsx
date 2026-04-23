import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { Gift, TrendingUp, Award } from "lucide-react";

interface RewardData {
  points: number;
  total_earned: number;
  last_activity: string;
}

interface Transaction {
  id: string;
  description: string;
  points: number;
  transaction_type: string;
  created_at: string;
}

const RewardsPanel = () => {
  const [rewards, setRewards] = useState<RewardData | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    fetchRewards();
    fetchTransactions();
  }, []);

  const fetchRewards = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from('rewards')
      .select('*')
      .eq('user_id', user.id)
      .single();
    
    if (data) setRewards(data);
  };

  const fetchTransactions = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from('reward_transactions')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(10);
    
    if (data) setTransactions(data);
  };

  return (
    <div className="space-y-6">
      <Card className="p-6 bg-gradient-to-br from-primary/10 to-secondary/10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Gift className="h-6 w-6 text-primary" />
            Your Rewards
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-card rounded-xl p-6 border border-border">
            <p className="text-muted-foreground mb-2">Current Points</p>
            <p className="text-4xl font-bold text-primary">{rewards?.points || 0}</p>
          </div>
          <div className="bg-card rounded-xl p-6 border border-border">
            <p className="text-muted-foreground mb-2">Total Earned</p>
            <p className="text-4xl font-bold text-secondary">{rewards?.total_earned || 0}</p>
          </div>
        </div>

        <div className="mt-6 p-4 bg-card rounded-lg border border-border">
          <h3 className="font-semibold mb-2 flex items-center gap-2">
            <Award className="h-5 w-5 text-primary" />
            How to Earn Points
          </h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>• Sign up bonus: +100 points</li>
            <li>• Daily symptom check-in: +10 points</li>
            <li>• Complete health assessment: +50 points</li>
            <li>• Book a consultation: +20 points</li>
            <li>• Refer a friend: +100 points</li>
          </ul>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          Recent Activity
        </h3>
        <div className="space-y-3">
          {transactions.map((transaction) => (
            <div key={transaction.id} className="flex justify-between items-center p-3 bg-muted rounded-lg">
              <div>
                <p className="font-medium">{transaction.description}</p>
                <p className="text-sm text-muted-foreground">
                  {new Date(transaction.created_at).toLocaleDateString()}
                </p>
              </div>
              <div className={`font-semibold ${transaction.points > 0 ? 'text-secondary' : 'text-destructive'}`}>
                {transaction.points > 0 ? '+' : ''}{transaction.points}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default RewardsPanel;
