import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, UserPlus, Handshake, DollarSign } from "lucide-react";

async function getStats() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const now = new Date();
    const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

    const [totalRes, newRes, revenueRes] = await Promise.all([
      supabase.from("customers").select("id", { count: "exact", head: true }).eq("user_id", user.id),
      supabase.from("customers").select("id", { count: "exact", head: true }).eq("user_id", user.id).gte("created_at", firstOfMonth),
      supabase.from("customers").select("revenue").eq("user_id", user.id),
    ]);

    const totalRevenue = (revenueRes.data ?? []).reduce(
      (sum: number, c: { revenue: number | null }) => sum + (c.revenue ?? 0),
      0
    );

    return {
      total: totalRes.count ?? 0,
      newThisMonth: newRes.count ?? 0,
      activeDeals: 0, // placeholder — no deals table yet
      revenue: totalRevenue,
    };
  } catch {
    return null;
  }
}

export default async function DashboardPage() {
  const stats = await getStats();

  const cards = [
    {
      title: "Total Customers",
      value: stats?.total ?? 0,
      icon: Users,
      description: "All registered customers",
    },
    {
      title: "New This Month",
      value: stats?.newThisMonth ?? 0,
      icon: UserPlus,
      description: "Customers added this month",
    },
    {
      title: "Active Deals",
      value: stats?.activeDeals ?? 0,
      icon: Handshake,
      description: "Deals currently in progress",
    },
    {
      title: "Total Revenue",
      value: `$${(stats?.revenue ?? 0).toLocaleString()}`,
      icon: DollarSign,
      description: "Cumulative revenue from customers",
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ title, value, icon: Icon, description }) => (
          <Card key={title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {title}
              </CardTitle>
              <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{value}</div>
              <p className="text-xs text-muted-foreground mt-1">{description}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
