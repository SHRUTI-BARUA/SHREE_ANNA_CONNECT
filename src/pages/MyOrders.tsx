import React, { useState, useEffect } from "react";
import { ShoppingCart, Star } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/lib/supabase";
import OrderCard from "@/components/ui/OrderCard";
import { Button } from "@/components/ui/button";

// ------------------ Types ------------------
type ProfileType = "farmer" | "buyer";

interface Order {
  id: string;
  productName: string;
  image?: string | null;
  quantity: number;
  status: string;
  date: Date;
  amount_inr: number;
}

interface OrdersListProps {
  orders: Order[];
  profileType: ProfileType;
  onUpdateStatus: (id: string, status: string) => void;
  onWriteReview: (order: Order) => void;
}

// ------------------ MyOrders Component ------------------
export default function MyOrders() {
  const [profileType, setProfileType] = useState<ProfileType>("farmer");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);

  // ⭐ Review Modal States
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  // ------------------------ Get Logged-in User ----------------------------
  useEffect(() => {
    const getUser = async () => {
      const { data, error } = await supabase.auth.getUser();
      if (!error && data?.user) {
        setUserId(data.user.id);
      }
    };
    getUser();
  }, []);

  // ------------------------ Fetch Orders ---------------------------------
  useEffect(() => {
    if (!userId) return;

    const fetchOrders = async () => {
      setLoading(true);
      try {
        const { data: ordersData, error } = await supabase
          .from("orders")
          .select(
            `
            id,
            weight,
            amount_inr,
            status,
            created_at,
            product:product_id (
              id,
              title,
              images,
              seller_id
            ),
            buyer:profile_id ( id )
          `
          )
          .order("created_at", { ascending: false });

        if (error) throw error;

        const rawOrders = (ordersData ?? []) as any[];

        // Filter by profile type
        const filteredOrders = rawOrders.filter((o) =>
          profileType === "buyer"
            ? o.buyer?.id === userId
            : o.product?.seller_id === userId
        );

        const formattedOrders: Order[] = filteredOrders.map((o) => ({
          id: o.id,
          productName: o.product?.title ?? "Product deleted",
          image: o.product?.images?.[0] ?? null,
          quantity: o.weight,
          status: o.status,
          date: o.created_at ? new Date(o.created_at) : new Date(),
          amount_inr: o.amount_inr,
        }));

        setOrders(formattedOrders);
      } catch (err) {
        console.error("Error fetching orders:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [userId, profileType]);

  // -------------------- Categorize Orders ----------------------
  const pendingOrders = orders.filter((o) =>
    ["pending", "confirmed"].includes(o.status)
  );
  const activeOrders = orders.filter((o) =>
    ["processing", "shipped"].includes(o.status)
  );
  const completedOrders = orders.filter((o) =>
    ["delivered", "cancelled"].includes(o.status)
  );

  const handleUpdateStatus = (id: string, status: string) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === id ? { ...order, status } : order
      )
    );
  };

  // ⭐ Called from OrderCard → opens review modal
  const openReviewModal = (order: Order) => {
    setSelectedOrder(order);
    setShowReviewModal(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Loading your orders...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-green-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">

        {/* Toggle farmer/buyer */}
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setProfileType("farmer")}
            className={`px-4 py-2 rounded-lg border ${
              profileType === "farmer"
                ? "bg-green-600 text-white"
                : "bg-white text-gray-700"
            }`}
          >
            Farmer (My Sales)
          </button>

          <button
            onClick={() => setProfileType("buyer")}
            className={`px-4 py-2 rounded-lg border ${
              profileType === "buyer"
                ? "bg-blue-600 text-white"
                : "bg-white text-gray-700"
            }`}
          >
            Buyer (My Purchases)
          </button>
        </div>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {profileType === "farmer"
              ? "My Sales Orders"
              : "My Purchase Orders"}
          </h1>
          <p className="text-gray-600">Track and manage your orders</p>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-8">
            <TabsTrigger value="all">All ({orders.length})</TabsTrigger>
            <TabsTrigger value="pending">
              Pending ({pendingOrders.length})
            </TabsTrigger>
            <TabsTrigger value="active">
              Active ({activeOrders.length})
            </TabsTrigger>
            <TabsTrigger value="completed">
              Completed ({completedOrders.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all">
            <OrdersList
              orders={orders}
              profileType={profileType}
              onUpdateStatus={handleUpdateStatus}
              onWriteReview={openReviewModal}
            />
          </TabsContent>

          <TabsContent value="pending">
            <OrdersList
              orders={pendingOrders}
              profileType={profileType}
              onUpdateStatus={handleUpdateStatus}
              onWriteReview={openReviewModal}
            />
          </TabsContent>

          <TabsContent value="active">
            <OrdersList
              orders={activeOrders}
              profileType={profileType}
              onUpdateStatus={handleUpdateStatus}
              onWriteReview={openReviewModal}
            />
          </TabsContent>

          <TabsContent value="completed">
            <OrdersList
              orders={completedOrders}
              profileType={profileType}
              onUpdateStatus={handleUpdateStatus}
              onWriteReview={openReviewModal}
            />
          </TabsContent>
        </Tabs>
      </div>

      {/* ⭐ REVIEW MODAL */}
      {showReviewModal && selectedOrder && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-[350px]">

            <h2 className="text-xl font-bold mb-3">Write a Review</h2>

            {/* Rating Stars */}
            <div className="flex gap-1 mb-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star
                  key={i}
                  onClick={() => setRating(i)}
                  className="w-6 h-6 cursor-pointer"
                  fill={i <= rating ? "#FACC15" : "none"}
                  stroke="#FACC15"
                />
              ))}
            </div>

            <textarea
              className="w-full border p-2 rounded mb-3"
              placeholder="Write your review..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />

            <Button
  onClick={async () => {
    if (!selectedOrder || !userId) return;

    // Fetch product_id from order
    const { data: orderData, error: orderError } = await supabase
      .from("orders")
      .select("product_id")
      .eq("id", selectedOrder.id)
      .single();

    if (orderError || !orderData?.product_id) {
      return alert("Unable to fetch product for review.");
    }

    // Insert review into product_reviews table
    const { error } = await supabase.from("product_reviews").insert({
      product_id: orderData.product_id,
      profile_id: userId,
      rating,
      comment,
    });

    if (!error) {
      alert("Review submitted!");
      setShowReviewModal(false);
      setRating(0);
      setComment("");
    } else {
      console.error(error);
      alert("Error submitting review.");
    }
  }}
  className="w-full bg-green-600 text-white py-2 rounded"
>
  Submit Review
</Button>

          </div>
        </div>
      )}
    </div>
  );
}

// --------------------------- OrdersList Component ---------------------------
function OrdersList({
  orders,
  profileType,
  onUpdateStatus,
  onWriteReview,
}: OrdersListProps) {
  if (!orders.length) {
    return (
      <div className="text-center py-20">
        <ShoppingCart className="w-24 h-24 mx-auto text-gray-300 mb-4" />
        <h3 className="text-2xl font-semibold text-gray-700 mb-2">
          No orders found
        </h3>
        <p className="text-gray-500">Orders will appear here once placed</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <OrderCard
          key={order.id}
          order={order}
          profileType={profileType}
          onUpdateStatus={onUpdateStatus}
          onWriteReview={() => onWriteReview(order)}
        />
      ))}
    </div>
  );
}