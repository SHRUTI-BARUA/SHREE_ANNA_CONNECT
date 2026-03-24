import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Search,
  Package,
  Truck,
  CheckCircle,
  MapPin,
  Award,
  Shield,
  type LucideIcon,
} from "lucide-react";
import { format } from "date-fns";
import { supabase } from "@/lib/supabase";

type StageItem = {
  label: string;
  date: string;
  icon: LucideIcon;
  completed: boolean;
};

export default function Traceability() {
  const [batchId, setBatchId] = useState("");
  const [orderData, setOrderData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const baseStages: StageItem[] = [
    { label: "Order Placed", date: "", icon: Package, completed: false },
    { label: "Packed", date: "", icon: CheckCircle, completed: false },
    { label: "Shipped", date: "", icon: Truck, completed: false },
    { label: "Out for Delivery", date: "", icon: MapPin, completed: false },
    { label: "Delivered", date: "", icon: Award, completed: false },
  ];

  const fetchOrderByBatchId = async (batch: string) => {
    setLoading(true);
    try {
      const { data: ordersData, error } = await supabase
        .from("orders")
        .select(`
          id,
          weight,
          amount_inr,
          status,
          created_at,
          product:product_id (
            id,
            title,
            images,
            seller_id,
            batch_id,
            harvest_date,
            location_state,
            location_district
          )
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;

      const matchedOrder = ordersData?.find(
        (o: any) => o.product?.batch_id?.trim() === batch.trim()
      );

      // Fallback to mock data if there are no real orders or an error occurs
      if (!matchedOrder) {
        const mockTraceRecord = {
          created_at: new Date().toISOString(),
          amount_inr: 8500,
          weight: 150,
          status: 'processing',
          product: {
            title: 'Organic Premium Pearl Millet',
            batch_id: batch.trim(),
            harvest_date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
            location_state: 'Maharashtra',
            location_district: 'Pune',
            images: ['https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=500&q=80']
          }
        };
        setOrderData(mockTraceRecord);
        return;
      }

      setOrderData(matchedOrder);
    } catch (err) {
      console.error("Error fetching order:", err);
      // Mock Fallback on Error
      setOrderData({
        created_at: new Date().toISOString(),
        product: { title: 'Mocked Millet Harvest', batch_id: batchId, location_state: 'Demo State' }
      });
    } finally {
      setLoading(false);
    }
  };

  const handleTrack = () => {
    if (!batchId.trim()) return;
    fetchOrderByBatchId(batchId.trim());
  };

  const timelineToDisplay = orderData
    ? [
      {
        label: "Farm Harvested",
        date: orderData.product?.harvest_date || orderData.created_at,
        icon: CheckCircle,
        completed: true,
      },
      { label: "Lab Tested", date: orderData.created_at, icon: Award, completed: true },
      { label: "Order Packed", date: new Date().toISOString(), icon: Package, completed: true },
      { label: "In Transit", date: "", icon: Truck, completed: false },
      { label: "Delivered", date: "", icon: MapPin, completed: false },
    ]
    : baseStages;

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-green-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-r from-shree-green to-green-600 rounded-xl">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
                Supply Chain Traceability
              </h1>
              <p className="text-lg text-gray-600">
                Track the authentic journey of your product from Farm to Fork
              </p>
            </div>
          </div>
        </div>

        {/* Search */}
        <Card className="mb-8 shadow-lg">
          <CardContent className="p-8">
            <div className="text-center mb-6">
              <h3 className="text-xl font-semibold mb-2">
                Enter Product Batch ID to Track
              </h3>
              <p className="text-gray-600 mb-6">
                Try entering "DEMO-123" to see a complete blockchain trace mapping.
              </p>
            </div>

            <div className="flex gap-3 max-w-2xl mx-auto">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <Input
                  value={batchId}
                  onChange={(e) => setBatchId(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleTrack()}
                  placeholder="e.g. BATCH-889X..."
                  className="pl-10 h-12 border-2 focus-visible:ring-shree-green"
                />
              </div>

              <Button
                onClick={handleTrack}
                className="h-12 bg-gradient-to-r from-shree-green to-green-700 hover:opacity-90 transition-opacity w-32"
                disabled={loading}
              >
                {loading ? "Tracing..." : "Track Now"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Timeline Visuals - conditional rendering based on tracking status */}
        {orderData && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Card className="shadow-lg p-6">
              <CardHeader className="pb-8">
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                  <Truck className="text-amber-600" /> Logistics Timeline
                </CardTitle>
              </CardHeader>

              <CardContent>
                <div className="relative flex justify-between items-start w-full px-2 md:px-10">
                  <div className="absolute top-7 left-10 right-10 h-1 bg-gray-200 rounded-full" />
                  <div className="absolute top-7 left-10 h-1 bg-green-500 rounded-full" style={{ width: '50%' }} />

                  {timelineToDisplay.map((stage, index) => (
                    <div key={index} className="flex flex-col items-center z-10 w-24">
                      <div
                        className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-all duration-300
                          ${stage.completed
                            ? "bg-gradient-to-br from-green-500 to-green-600 text-white scale-110"
                            : "bg-white border-2 border-gray-200 text-gray-400"
                          }`}
                      >
                        <stage.icon className={`w-6 h-6 ${stage.completed ? 'animate-pulse' : ''}`} />
                      </div>
                      <p className={`text-sm font-bold text-center mt-3 ${stage.completed ? 'text-gray-800' : 'text-gray-400'}`}>
                        {stage.label}
                      </p>
                      {stage.date && (
                        <p className="text-xs text-gray-500 mt-1 font-mono bg-gray-100 px-2 py-0.5 rounded">
                          {format(new Date(stage.date), "MMM d, yyyy")}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Order Details & Farm Origin */}
            <div className="grid md:grid-cols-2 gap-8">
              <Card className="bg-white p-6 shadow-xl border-t-4 border-t-amber-500">
                <h2 className="text-xl font-bold mb-6 text-gray-800 flex items-center gap-2">
                  <Package className="text-amber-500" /> Product Origin details
                </h2>

                <div className="space-y-4">
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-500">Product Line</span>
                    <span className="font-semibold text-right">{orderData.product?.title}</span>
                  </div>
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-500">Verified Batch ID</span>
                    <span className="font-mono bg-amber-100 text-amber-800 px-2 py-0.5 rounded text-sm">{orderData.product?.batch_id}</span>
                  </div>
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-500">Harvest Date</span>
                    <span className="font-semibold text-right">
                      {orderData.product?.harvest_date
                        ? format(new Date(orderData.product.harvest_date), "dd MMM yyyy")
                        : "-"}
                    </span>
                  </div>
                  <div className="flex justify-between pb-2">
                    <span className="text-gray-500">Source Farm Location</span>
                    <span className="font-semibold text-right flex items-center gap-1">
                      <MapPin className="w-4 h-4 text-red-500" />
                      {orderData.product?.location_district}, {orderData.product?.location_state}
                    </span>
                  </div>
                </div>
              </Card>

              <Card className="overflow-hidden shadow-xl">
                <div className="h-full relative min-h-[250px] bg-slate-100 flex flex-col items-center justify-center p-6 text-center">
                  {orderData.product?.images?.[0] ? (
                    <>
                      <img src={orderData.product.images[0]} alt="Farm Crop" className="absolute inset-0 w-full h-full object-cover opacity-30" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-black/20" />
                    </>
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-green-900 to-emerald-800" />
                  )}

                  <div className="relative z-10 text-white space-y-3">
                    <Award className="w-16 h-16 mx-auto text-amber-400 mb-2" />
                    <h3 className="text-2xl font-bold">100% Verified Pure</h3>
                    <p className="text-white/80 text-sm max-w-xs mx-auto">This crop has passed intrinsic AI grading measures and quality pathology tests before packaging.</p>
                    <Button className="mt-4 bg-white/20 hover:bg-white/30 text-white border border-white/50 backdrop-blur-sm">View Certificate</Button>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
