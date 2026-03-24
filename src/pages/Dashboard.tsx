import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/stores/authStore";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Package,
  IndianRupee,
  ShoppingCart,
  TrendingUp,
  Plus,
  LineChart as LineChartIcon,
  ArrowUp,
  Sprout,
  Layers,
  User,
  Check,
  Loader2,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const salesData = [
  { month: "Jan", sales: 4000 },
  { month: "Feb", sales: 3000 },
  { month: "Mar", sales: 5000 },
  { month: "Apr", sales: 6000 },
  { month: "May", sales: 8000 },
  { month: "Jun", sales: 10000 },
];

export default function Dashboard() {
  const { user } = useAuthStore();
  const navigate = useNavigate();

  // ---- PROFILE LOAD ----
  const { data: profile, isLoading } = useQuery({
    queryKey: ["user-profile", user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (error && error.code !== "PGRST116") {
        console.error("Error fetching profile:", error);
        return null;
      }
      return data;
    },
    enabled: !!user?.id,
  });

  // ---- ROLE-BASED REDIRECT (profile मौजूद है) ----
  useEffect(() => {
    if (!profile) return;

    if (
      profile.profile_type === "buyer" ||
      profile.profile_type === "consumer"
    ) {
      navigate("/marketplace", { replace: true });
    }
  }, [profile, navigate]);

  // ---- FETCH LIVE DASHBOARD METRICS ----
  const { data: dashboardData, isLoading: metricsLoading } = useQuery({
    queryKey: ["dashboard-metrics", user?.id],
    queryFn: async () => {
      if (!user?.id) return null;

      // 1. Fetch user's active products
      const { data: productsData, error: productError } = await supabase
        .from("products")
        .select("*")
        .eq("seller_id", user.id);

      if (productError) console.error("Error fetching products", productError);

      const products = productsData || [];
      const productIds = products.map((p) => p.id);

      const activeProductsCount = products.filter((p) => p.is_active !== false).length;

      // 2. Fetch all orders and find matching
      const { data: ordersData, error: orderError } = await supabase
        .from("orders")
        .select("*");

      if (orderError) console.error("Error fetching orders", orderError);

      const allOrders = ordersData || [];
      // Filter out orders related to this user's products
      const sellerOrders = allOrders.filter((o) => productIds.includes(o.product_id));

      let totalRevenue = 0;
      let pendingOrdersCount = 0;

      sellerOrders.forEach((order) => {
        if (order.status !== "cancelled") totalRevenue += Number(order.amount_inr || 0);
        if (String(order.status).toLowerCase() === "pending" || String(order.status).toLowerCase() === "processing") {
          pendingOrdersCount++;
        }
      });

      // 3. Simple static market trend calculation simulator based on total revenue presence
      const marketTrendLabel = totalRevenue > 0 ? "+5.2%" : "0.0%";
      const marketTrendColor = totalRevenue > 0 ? "text-green-600" : "text-gray-500";

      // 4. Generate dynamic chart data based on orders
      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const currentMonthIndex = new Date().getMonth();
      const chartMap: Record<string, number> = {};

      // Initialize past 6 months to 0
      for (let i = 5; i >= 0; i--) {
        let mIdx = currentMonthIndex - i;
        if (mIdx < 0) mIdx += 12;
        chartMap[months[mIdx]] = 0;
      }

      sellerOrders.forEach((order) => {
        if (order.created_at || order.date) {
          const date = new Date(order.created_at || order.date);
          const mo = months[date.getMonth()];
          if (chartMap[mo] !== undefined) {
            chartMap[mo] += Number(order.amount_inr || 0);
          }
        }
      });

      const dynamicSalesData = Object.keys(chartMap).map(key => ({
        month: key,
        sales: chartMap[key]
      }));

      // Top Millet Breakdown
      const milletTypes: Record<string, number> = {};
      products.forEach((p) => {
        const type = p.millet_type || 'Unknown';
        milletTypes[type] = (milletTypes[type] || 0) + 1;
      });

      return {
        activeProductsCount,
        totalRevenue,
        pendingOrdersCount,
        marketTrendLabel,
        marketTrendColor,
        dynamicSalesData,
        sellerOrders,
        milletTypes,
        recentOrderDisplay: sellerOrders.slice(0, 5) // Most recent 5
      };
    },
    enabled: !!user?.id,
  });


  // ---- LOADER ----
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-brand-orange" />
      </div>
    );
  }

  // ---- NO PROFILE => ROLE SELECTION ----
  if (!profile && user) {
    return (
      <div className="min-h-screen bg-background">
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-500 via-amber-400 to-green-500 py-16 px-8 text-center">
          <div className="max-w-4xl mx-auto">
            <div className="w-24 h-24 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
              <Package className="w-12 h-12 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-white mb-3">
              Welcome to Shree Anna Connect!
            </h1>
            <p className="text-white text-lg mb-6">
              Choose how you want to use the platform.
            </p>
          </div>
        </div>

        {/* Role Selection Cards */}
        <div className="max-w-6xl mx-auto px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {/* FARMER / FPO / SHG */}
            <Card
              className="shadow-lg hover:shadow-xl transition cursor-pointer hover:-translate-y-1"
              onClick={() => navigate("/profile?role=farmer")}
            >
              <CardContent className="p-6">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Sprout className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-xl font-bold text-center mb-2">
                  Farmer / FPO / SHG
                </h3>
                <p className="text-muted-foreground text-center mb-4">
                  I want to sell my millet products
                </p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-600" />
                    <span>List products & manage inventory</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-600" />
                    <span>Connect directly with buyers</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            {/* BUYER / PROCESSOR / TRADER */}
            <Card
              className="shadow-lg hover:shadow-xl transition cursor-pointer hover:-translate-y-1"
              onClick={() => navigate("/profile?role=buyer")}
            >
              <CardContent className="p-6">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Layers className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold text-center mb-2">
                  Buyer / Processor / Trader
                </h3>
                <p className="text-muted-foreground text-center mb-4">
                  I want to buy millets or bulk lots
                </p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-blue-600" />
                    <span>Discover verified farmers & lots</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-blue-600" />
                    <span>Bulk procurement made easy</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            {/* CONSUMER */}
            <Card
              className="shadow-lg hover:shadow-xl transition cursor-pointer hover:-translate-y-1"
              onClick={() => navigate("/profile?role=consumer")}
            >
              <CardContent className="p-6">
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <User className="w-8 h-8 text-purple-600" />
                </div>
                <h3 className="text-xl font-bold text-center mb-2">
                  Consumer
                </h3>
                <p className="text-muted-foreground text-center mb-4">
                  I want to explore millet-based products
                </p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-purple-600" />
                    <span>Buy healthy millet products</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-purple-600" />
                    <span>Support farmers directly</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>

          <div className="text-center text-sm text-muted-foreground">
            You can update your details anytime from Profile settings.
          </div>
        </div>
      </div>
    );
  }

  // ---- PROFILE PRESENT (mainly farmer dashboard) ----
  const profileName =
    profile?.contact_person_name ||
    user?.user_metadata?.full_name ||
    user?.email?.split("@")[0] ||
    "User";

  return (
    <div className="min-h-screen bg-background p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Greeting */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            नमस्ते, {profileName}! 👋
          </h1>
          <p className="text-muted-foreground text-lg">
            Your real-time farming dashboard.
          </p>
        </div>

        {/* Metrics */}
        {metricsLoading ? (
          <div className="py-20 flex justify-center"><Loader2 className="w-10 h-10 animate-spin text-brand-orange" /></div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">
                        Active Products
                      </p>
                      <p className="text-2xl font-bold">{dashboardData?.activeProductsCount || 0}</p>
                    </div>
                    <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
                      <Package className="w-6 h-6 text-amber-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">
                        Total Revenue
                      </p>
                      <p className="text-2xl font-bold">₹{dashboardData?.totalRevenue?.toLocaleString('en-IN') || 0}</p>
                    </div>
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                      <IndianRupee className="w-6 h-6 text-green-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">
                        Pending Orders
                      </p>
                      <p className="text-2xl font-bold">{dashboardData?.pendingOrdersCount || 0}</p>
                    </div>
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <ShoppingCart className="w-6 h-6 text-blue-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">
                        Market Trend
                      </p>
                      <div className="flex items-center gap-1">
                        {dashboardData && dashboardData.totalRevenue > 0 && <ArrowUp className="w-4 h-4 text-green-600" />}
                        <p className={`text-2xl font-bold ${dashboardData?.marketTrendColor}`}>{dashboardData?.marketTrendLabel}</p>
                      </div>
                      <p className={`text-sm mt-1 ${dashboardData?.marketTrendColor}`}>{dashboardData && dashboardData.totalRevenue > 0 ? "Prices rising" : "No recent sales"}</p>
                    </div>
                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 text-purple-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <Card>
                <CardHeader>
                  <CardTitle>Sales Revenue History (Last 6 Months)</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={dashboardData?.dynamicSalesData || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="month" stroke="#6b7280" />
                      <YAxis stroke="#6b7280" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#fff",
                          border: "1px solid #e5e7eb",
                          borderRadius: "8px",
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="sales"
                        stroke="hsl(38 92% 50%)"
                        strokeWidth={2}
                        dot={{ fill: "hsl(38 92% 50%)", r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Portfolio Crop Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  {dashboardData?.milletTypes && Object.keys(dashboardData.milletTypes).length > 0 ? (
                    <div className="flex flex-col gap-3 py-4">
                      {Object.keys(dashboardData.milletTypes).map((type, idx) => (
                        <div key={idx} className="flex justify-between items-center bg-amber-50 rounded-lg p-3">
                          <span className="font-semibold text-gray-800">{type}</span>
                          <span className="bg-amber-500 text-white rounded-full px-3 py-1 text-sm">{dashboardData.milletTypes[type]} Listings</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="h-[250px] flex items-center justify-center text-muted-foreground flex-col gap-2">
                      <Sprout className="w-12 h-12 opacity-30" />
                      <p>No products listed yet.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Recent Orders */}
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Recent Sales Actions</CardTitle>
              </CardHeader>
              <CardContent>
                {dashboardData?.recentOrderDisplay && dashboardData.recentOrderDisplay.length > 0 ? (
                  <div className="space-y-4">
                    {dashboardData.recentOrderDisplay.map((order, i) => (
                      <div key={i} className="flex justify-between items-center border-b pb-3 last:border-0 last:pb-0">
                        <div>
                          <p className="font-semibold text-gray-800">Order #{String(order.id).substring(0, 6)}</p>
                          <p className="text-sm text-gray-500">{new Date(order.created_at || Date.now()).toLocaleDateString()}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-green-700">₹{order.amount_inr}</p>
                          <p className="text-xs uppercase bg-blue-100 text-blue-700 rounded px-2 py-0.5 inline-block mt-1">{order.status || 'Paid'}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <ShoppingCart className="w-16 h-16 mx-auto text-muted-foreground mb-4 opacity-50" />
                    <p className="text-muted-foreground">No recent orders acquired.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}

        {/* Quick Actions */}
        <div className="flex flex-wrap gap-4">
          <Button
            onClick={() => navigate("/myproducts")}
            className="bg-brand-orange hover:bg-brand-orange/90 text-white px-6 py-3 text-base font-semibold rounded-lg shadow-lg transition-opacity"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add New Product
          </Button>
          <Button
            onClick={() => navigate("/marketplace")}
            className="bg-brand-green hover:bg-brand-green/90 text-white px-6 py-3 text-base font-semibold rounded-lg shadow-lg transition-opacity"
          >
            <ShoppingCart className="w-5 h-5 mr-2" />
            Browse Marketplace
          </Button>
          <Button
            onClick={() => navigate("/market-insights")}
            className="bg-brand-blue hover:bg-brand-blue/90 text-white px-6 py-3 text-base font-semibold rounded-lg shadow-lg transition-opacity"
          >
            <LineChartIcon className="w-5 h-5 mr-2" />
            Market Insights
          </Button>
        </div>
      </div>
    </div>
  );
}
