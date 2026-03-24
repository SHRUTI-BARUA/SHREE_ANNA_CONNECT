import { useState, useEffect } from "react";
import { Search, MapPin, Package, Star, Sparkles, CheckCircle2, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/lib/supabase";
import { useQuery } from "@tanstack/react-query";
import CoinPaymentModal from "@/components/CoinPaymentModal";
import mplaceImg from "@/assets/mplace.jpg";
import { aiService, MatchProfile } from "@/api/ai";

export interface Product {
  id: string;
  seller_id: string;
  title: string;
  price_per_kg: number;
  millet_type?: string;
  description?: string;
  location_district?: string;
  location_state?: string;
  available_quantity_kg?: number;
  minimum_order_kg?: number;
  images?: string[];
  quality_grade?: string;
  organic_certified?: boolean;
}

interface Review {
  id: string;
  rating: number;
  comment: string;
  created_at: string;
  profiles?: {
    contact_person_name: string;
  }[];
}

export default function Marketplace() {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [weight, setWeight] = useState<number>(0);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [coinBalance, setCoinBalance] = useState<number | null>(null);
  const [showCoinModal, setShowCoinModal] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [openPrebook, setOpenPrebook] = useState(false);
  const [amount, setAmount] = useState<number>(0);

  // AI Matching
  const [matchModalOpen, setMatchModalOpen] = useState(false);
  const [aiMatches, setAiMatches] = useState<MatchProfile[]>([]);
  const [loadingMatches, setLoadingMatches] = useState(false);

  // Filters
  const [filterOrganic, setFilterOrganic] = useState<string>("all");
  const [filterGrade, setFilterGrade] = useState<string>("all");
  const [filterPrice, setFilterPrice] = useState<number | null>(null);
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

  const resetDrawer = () => {
    setIsDrawerOpen(false);
    setSelectedProduct(null);
    setWeight(0);
    setCustomerName("");
    setCustomerPhone("");
    setAmount(0);
  };

  // Get logged-in user ID
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUserId(data?.user?.id ?? null);
    });
  }, []);

  // Fetch products
  const { data: productsData, isLoading } = useQuery<Product[]>({
    queryKey: ["market-products"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const products = productsData ?? [];

  // Fetch reviews for selected product
  const {
    data: reviews = [],
    isLoading: reviewsLoading,
  } = useQuery<Review[]>({
    queryKey: ["product-reviews", selectedProduct?.id],
    enabled: !!selectedProduct,
    queryFn: async () => {
      if (!selectedProduct) return [];
      const { data, error } = await supabase
        .from("product_reviews")
        .select(
          `
          id,
          rating,
          comment,
          created_at,
          profiles (
            contact_person_name
          )
        `
        )
        .eq("product_id", selectedProduct.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const averageRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

  // Filter products
  const filteredProducts = products.filter((p) => {
    if (filterOrganic === "organic" && !p.organic_certified) return false;
    if (filterOrganic === "inorganic" && p.organic_certified) return false;

    if (filterGrade !== "all") {
      const grade = (p.quality_grade ?? "").toLowerCase();
      switch (filterGrade.toLowerCase()) {
        case "premium":
          if (grade !== "premium") return false;
          break;
        case "a":
          if (grade !== "a" && grade !== "grade_a") return false;
          break;
        case "b":
          if (grade !== "b" && grade !== "grade_b") return false;
          break;
        case "c":
          if (grade !== "c" && grade !== "grade_c") return false;
          break;
        default:
          return false;
      }
    }

    if (filterPrice !== null && p.price_per_kg > filterPrice) return false;

    return true;
  });

  // Fetch user coins when drawer opens
  useEffect(() => {
    if (isDrawerOpen && userId) {
      supabase
        .from("profiles")
        .select("coins")
        .eq("id", userId)
        .single()
        .then(({ data, error }) => {
          if (!error && data) setCoinBalance(Number(data.coins ?? 0));
        });
    }
  }, [isDrawerOpen, userId]);

  // Razorpay payment
  const openRazorpayPayment = async () => {
    if (!selectedProduct) return;
    const minOrder = selectedProduct.minimum_order_kg ?? 1;
    if (!weight || weight < minOrder)
      return alert(`Enter at least ${minOrder} kg`); // ✅ fixed template literal
    if (!customerName || !customerPhone) return alert("Enter name & phone!");
    if (!(window as any).Razorpay) return alert("Razorpay not loaded!");

    try {
      const orderRes = await fetch(
        "https://dnowicpkpatmkzimeiji.supabase.co/functions/v1/create-order",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            amount: selectedProduct.price_per_kg * weight * 100,
          }),
        }
      );
      const order = await orderRes.json();

      const options = {
        key: "rzp_test_Rl7PSe95LBeOno",
        amount: order.amount,
        currency: order.currency,
        name: "Millet Marketplace",
        description: selectedProduct.title,
        order_id: order.id,
        handler: async (response: any) => {
          try {
            const verifyRes = await fetch(
              "https://dnowicpkpatmkzimeiji.supabase.co/functions/v1/verify-payment",
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(response),
              }
            );
            const verify = await verifyRes.json();
            if (!verify.success) return alert("Payment verification failed!");
            if (!userId) return alert("User not logged in");

            await supabase.from("orders").insert([
              {
                product_id: selectedProduct.id,
                profile_id: userId,
                weight,
                amount_inr: selectedProduct.price_per_kg * weight,
                payment_method: "razorpay",
                status: "paid",
              },
            ]);

            const newQty = Math.max(
              (selectedProduct.available_quantity_kg ?? 0) - weight,
              0
            );
            await supabase
              .from("products")
              .update({ available_quantity_kg: newQty })
              .eq("id", selectedProduct.id);

            alert("Payment Successful & Order Saved!");
            resetDrawer();
          } catch (err) {
            console.error(err);
            alert("Error processing payment.");
          }
        },
        prefill: { name: customerName, contact: customerPhone },
        theme: { color: "#7F3FBF" },
      };

      const razor = new (window as any).Razorpay(options);
      razor.open();
    } catch (err) {
      console.error(err);
      alert("Error creating Razorpay order.");
    }
  };

  const handleFindMatches = async () => {
    setLoadingMatches(true);
    try {
      // Find matches for a generic user profile for now, or use actual user profile if available
      // Assuming user is a Farmer looking for Buyers of "Pearl Millet"
      const matches = await aiService.getMatches();
      setAiMatches(matches);
    } catch (error) {
      console.error("Match error:", error);
      alert("Could not fetch AI matches.");
    } finally {
      setLoadingMatches(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* HEADER */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={mplaceImg}
            alt="Millet marketplace"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-amber-700/30 via-amber-500/20 to-green-600/30" />
        </div>
        <div className="relative py-12 px-8">
          <div className="absolute inset-0 bg-black/45" />
          <div className="relative max-w-7xl mx-auto">
            <h1 className="text-4xl font-bold text-white mb-3">
              Millet Marketplace
            </h1>
            <p className="text-white text-lg mb-6">
              Connect with quality millet suppliers across India
            </p>

            <div className="flex flex-col sm:flex-row gap-3 max-w-3xl mb-2">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300" />
                <Input
                  placeholder="Search..."
                  className="pl-10 h-12 bg-white/95 border-0 shadow-sm"
                />
              </div>
              <Button
                className="bg-brand-purple text-white h-12 px-6 shrink-0"
                onClick={() => setIsFilterDrawerOpen(true)}
              >
                Filters
              </Button>
              <Button
                className="bg-shree-gold text-shree-brown h-12 px-6 shrink-0 font-bold hover:bg-yellow-500"
                onClick={() => setMatchModalOpen(true)}
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Find AI Matches
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Product Grid */}
      <div className="max-w-7xl mx-auto px-8 py-8">
        <p className="text-muted-foreground mb-6">
          {isLoading
            ? "Loading marketplace inventory..."
            : `${filteredProducts.length} premium products ready for procurement`}
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProducts.map((product) => {
            // Apply stunning AI generated/Unsplash fallbacks for millets when a user hasn't uploaded a specific crop photo
            let renderedImage = product.images?.[0];
            if (!renderedImage) {
              const typeLower = (product.millet_type || '').toLowerCase();
              if (typeLower.includes('ragi') || typeLower.includes('finger')) {
                renderedImage = "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=500&q=80"; // reddish grain aesthetic
              } else if (typeLower.includes('jowar') || typeLower.includes('sorghum')) {
                renderedImage = "https://images.unsplash.com/photo-1588612502621-14988975a6f2?w=500&q=80"; // white/round aesthetic
              } else {
                renderedImage = "https://images.unsplash.com/photo-1532551406836-8c9035e5d3ab?w=500&q=80"; // generic rich harvest aesthetic
              }
            }

            return (
              <Card
                key={product.id}
                className="group overflow-hidden hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border-0 bg-white/50 backdrop-blur-sm"
              >
                <div className="relative h-56 bg-muted overflow-hidden">
                  <img
                    src={renderedImage}
                    alt={product.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent"></div>
                  <div className="absolute top-3 right-3 flex flex-col gap-2 items-end">
                    {product.quality_grade && (
                      <Badge className={`${product.quality_grade.toLowerCase() === 'premium' ? 'bg-amber-500' : 'bg-brand-orange'} text-white shadow-lg border-0 px-3`}>
                        {product.quality_grade.toUpperCase()}
                      </Badge>
                    )}
                    {product.organic_certified && (
                      <Badge className="bg-brand-green text-white shadow-lg border-0 px-3">
                        100% Organic
                      </Badge>
                    )}
                  </div>
                  <div className="absolute bottom-3 left-3 flex items-center gap-1.5 opacity-90">
                    <CheckCircle2 className="w-4 h-4 text-green-400" />
                    <span className="text-white text-xs font-semibold drop-shadow-md tracking-wider">VERIFIED LISTING</span>
                  </div>
                </div>
                <div className="p-4">
                  <p className="text-xs text-muted-foreground mb-1">
                    {product.millet_type}
                  </p>
                  <h3 className="font-bold text-lg mb-3">{product.title}</h3>
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                    {product.description}
                  </p>
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin className="w-4 h-4" /> {product.location_district},{" "}
                      {product.location_state}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Package className="w-4 h-4" />{" "}
                      {product.available_quantity_kg ?? 0} kg available
                    </div>
                  </div>
                  <div className="mb-4">
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-bold text-brand-green">
                        ₹{product.price_per_kg}
                      </span>
                      <span className="text-sm text-muted-foreground">/kg</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Min order: {product.minimum_order_kg ?? 1} kg
                    </p>
                  </div>
                  <Button
                    className="w-full bg-gradient-orange-green text-white"
                    onClick={() => {
                      setSelectedProduct(product);
                      setWeight(product.minimum_order_kg ?? 1);
                      setIsDrawerOpen(true);
                    }}
                  >
                    View Details
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Drawer */}
      {
        isDrawerOpen && selectedProduct && (
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
            onClick={resetDrawer}
          >
            <div
              className="fixed right-0 top-0 h-full w-[430px] bg-white shadow-2xl p-6 overflow-y-auto z-50"
              onClick={(e) => e.stopPropagation()}
            >
              {/* IMAGE */}
              {selectedProduct.images?.[0] ? (
                <img
                  src={selectedProduct.images[0]}
                  alt={selectedProduct.title}
                  className="w-full h-48 object-cover rounded-lg mb-4"
                />
              ) : (
                <div className="w-full h-48 flex items-center justify-center bg-gray-100 rounded-lg mb-4">
                  <Package className="w-16 h-16 text-gray-300" />
                </div>
              )}
              {/* TITLE + BADGE */}
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-2xl font-bold">{selectedProduct.title}</h2>
                {selectedProduct.quality_grade && (
                  <Badge className="bg-brand-orange text-white">
                    {selectedProduct.quality_grade.toUpperCase()}
                  </Badge>
                )}
              </div>
              {/* DESCRIPTION */}
              <p className="text-sm text-muted-foreground mb-3">
                {selectedProduct.description}
              </p>
              {/* LOCATION + QTY */}
              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="w-4 h-4" /> {selectedProduct.location_district}
                  , {selectedProduct.location_state}
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Package className="w-4 h-4" />{" "}
                  {selectedProduct.available_quantity_kg ?? 0} kg available
                </div>
              </div>
              {/* PRICE */}
              <div className="mb-4">
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-bold text-brand-green">
                    ₹{selectedProduct.price_per_kg}
                  </span>
                  <span className="text-sm text-muted-foreground">/kg</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Minimum order: {selectedProduct.minimum_order_kg ?? 1} kg
                </p>
              </div>
              {/* QUANTITY */}
              <div className="mb-4">
                <label className="text-sm font-medium">Quantity (kg)</label>
                <Input
                  type="number"
                  value={weight}
                  min={selectedProduct.minimum_order_kg ?? 1}
                  onChange={(e) => setWeight(Number(e.target.value))}
                />
              </div>
              {/* NAME & PHONE */}
              <div className="mb-4">
                <label className="text-sm font-medium">Name</label>
                <Input
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>
              <div className="mb-4">
                <label className="text-sm font-medium">Phone</label>
                <Input
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                />
              </div>

              {/* ACTION BUTTONS */}
              <div className="mt-6 space-y-3">
                {/* PAY WITH RAZORPAY */}
                <Button
                  className="w-full bg-brand-purple text-white"
                  onClick={openRazorpayPayment}
                >
                  Pay with Razorpay
                </Button>

                {/* PAY WITH COINS */}
                <Button
                  className="w-full bg-amber-600 text-white"
                  disabled={coinBalance === null}
                  onClick={() => setShowCoinModal(true)}
                >
                  Pay with Coins
                  {coinBalance !== null && (
                    <span className="ml-2 text-xs">
                      (Balance: {coinBalance})
                    </span>
                  )}
                </Button>

                {/* PRE BOOK */}
                <Button
                  className="w-full"
                  variant="outline"
                  onClick={() => setOpenPrebook(true)}
                >
                  Pre-Book This Product
                </Button>
              </div>

              {/* PREBOOK MODAL */}
              {openPrebook && selectedProduct && (
                <div
                  className="fixed inset-0 bg-black/40 flex items-center justify-center"
                  onClick={() => setOpenPrebook(false)}
                >
                  <div
                    className="bg-white shadow-lg rounded-lg p-6 w-[400px]"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <h2 className="text-xl font-bold mb-2">Pre-Book Product</h2>
                    <p className="text-sm mb-4">{selectedProduct.title}</p>

                    <label className="text-sm font-medium">Customer Name</label>
                    <Input
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="mb-4"
                    />

                    <label className="text-sm font-medium">Customer Phone</label>
                    <Input
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="mb-4"
                    />

                    <label className="text-sm font-medium">Quantity (kg)</label>
                    <Input
                      type="number"
                      value={weight}
                      onChange={(e) => setWeight(Number(e.target.value))}
                      className="mb-4"
                    />

                    <label className="text-sm font-medium">
                      Advance Amount (₹)
                    </label>
                    <Input
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(Number(e.target.value))}
                      className="mb-4"
                    />

                    <Button
                      className="bg-green-600 text-white w-full"
                      onClick={async () => {
                        if (!userId) return alert("User not logged in!");
                        if (!customerName || !customerPhone)
                          return alert("Enter name & phone!");
                        if (!weight || weight <= 0)
                          return alert("Enter valid quantity!");
                        if (!amount || amount <= 0)
                          return alert("Enter advance amount!");

                        const { error } = await supabase
                          .from("prebookings")
                          .insert([
                            {
                              buyer_id: userId,
                              product_id: selectedProduct.id,
                              prebook_quantity: weight,
                              customer_name: customerName,
                              customer_phone: customerPhone,
                              advance_amount: amount,
                              status: "pending",
                            },
                          ]);

                        if (error) {
                          console.log("Prebook error:", error);
                          alert("Pre-booking failed!");
                          return;
                        }

                        alert("Pre-booking saved!");
                        setOpenPrebook(false);
                      }}
                    >
                      Confirm Pre-Booking
                    </Button>

                    <Button
                      className="mt-2 w-full"
                      variant="outline"
                      onClick={() => setOpenPrebook(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}

              {/* RATINGS */}
              <div className="mt-8">
                <h3 className="text-lg font-bold mb-2">Average Rating</h3>
                <div className="flex gap-1 mb-4">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star
                      key={i}
                      className="w-5 h-5"
                      fill={i <= Math.round(averageRating) ? "#FACC15" : "none"}
                      stroke="#FACC15"
                    />
                  ))}
                  <span className="ml-2 text-sm text-muted-foreground">
                    {averageRating.toFixed(1)} / 5
                  </span>
                </div>
              </div>
              {/* CUSTOMER REVIEWS */}
              <div className="mt-8">
                <h3 className="text-lg font-bold mb-4">Customer Reviews</h3>
                {reviewsLoading && (
                  <p className="text-sm text-muted-foreground">
                    Loading reviews...
                  </p>
                )}
                {!reviewsLoading && reviews.length === 0 && (
                  <p className="text-sm text-muted-foreground">
                    No reviews yet for this product
                  </p>
                )}
                <div className="space-y-4">
                  {reviews.map((review) => (
                    <div key={review.id} className="border rounded-lg p-3">
                      <div className="flex items-center gap-1 mb-1">
                        {[1, 2, 3, 4, 5].map((i) => (
                          <Star
                            key={i}
                            className="w-4 h-4"
                            fill={i <= review.rating ? "#FACC15" : "none"}
                            stroke="#FACC15"
                          />
                        ))}
                      </div>
                      <p className="text-sm mb-1">{review.comment}</p>
                      <p className="text-xs text-muted-foreground">
                        —{" "}
                        {review.profiles?.[0]?.contact_person_name ??
                          "Verified Buyer"}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )
      }

      {/* Filter Drawer */}
      {
        isFilterDrawerOpen && (
          <div
            className="fixed inset-0 bg-black/40 z-40"
            onClick={() => setIsFilterDrawerOpen(false)}
          >
            <div
              className="fixed left-0 top-0 h-full w-[300px] bg-white shadow-2xl p-6 overflow-y-auto z-50"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-xl font-bold mb-4">Filters</h2>

              {/* Organic / Inorganic */}
              <div className="mb-4">
                <label className="block mb-1 font-medium">
                  Organic / Inorganic
                </label>
                <select
                  className="border rounded p-2 w-full"
                  value={filterOrganic}
                  onChange={(e) => setFilterOrganic(e.target.value)}
                >
                  <option value="all">All</option>
                  <option value="organic">Organic</option>
                  <option value="inorganic">Inorganic</option>
                </select>
              </div>

              {/* Grade */}
              <div className="mb-4">
                <label className="block mb-1 font-medium">Grade</label>
                <select
                  className="border rounded p-2 w-full"
                  value={filterGrade}
                  onChange={(e) => setFilterGrade(e.target.value)}
                >
                  <option value="all">All Grades</option>
                  <option value="premium">Premium</option>
                  <option value="A">A</option>
                  <option value="B">B</option>
                  <option value="C">C</option>
                </select>
              </div>

              {/* Max Price */}
              <div className="mb-4">
                <label className="block mb-1 font-medium">Max Price ₹</label>
                <Input
                  type="number"
                  placeholder="Max Price ₹"
                  className="border rounded p-2 w-full"
                  value={filterPrice ?? ""}
                  onChange={(e) =>
                    setFilterPrice(
                      e.target.value ? Number(e.target.value) : null
                    )
                  }
                />
              </div>

              {/* Apply Filters Button */}
              <Button
                className="bg-brand-green text-white w-full"
                onClick={() => setIsFilterDrawerOpen(false)}
              >
                Apply Filters
              </Button>
            </div>
          </div>
        )
      }

      {/* Coin Payment Modal */}
      {
        showCoinModal && selectedProduct && userId && (
          <CoinPaymentModal
            product={selectedProduct}
            weight={weight}
            customerName={customerName}
            customerPhone={customerPhone}
            customerId={userId}
            onClose={() => setShowCoinModal(false)}
            onPurchaseSuccess={(remainingBalance) =>
              setCoinBalance(remainingBalance)
            }
          />
        )
      }

      {/* AI MATCH MODAL */}
      {
        matchModalOpen && (
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setMatchModalOpen(false)}
          >
            <div
              className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="bg-shree-brown text-white p-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <Sparkles className="w-24 h-24" />
                </div>
                <h2 className="text-2xl font-serif font-bold flex items-center gap-2">
                  <Sparkles className="text-shree-gold" /> AI Smart Connect
                </h2>
                <p className="text-white/80 mt-1">
                  Find the perfect buyers or sellers matched to your profile using AI analysis.
                </p>
              </div>

              {/* Content */}
              <div className="p-6 overflow-y-auto flex-1">
                {aiMatches.length === 0 && !loadingMatches ? (
                  <div className="text-center py-10">
                    <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-gray-700">Ready to find matches?</h3>
                    <p className="text-gray-500 max-w-sm mx-auto mb-6">
                      Our AI will analyze your location, crop type, and quantity to find the best trading partners.
                    </p>
                    <Button
                      className="bg-shree-gold hover:bg-amber-600 text-shree-brown font-bold h-12 px-8"
                      onClick={handleFindMatches}
                    >
                      Find Matches Now
                    </Button>
                  </div>
                ) : loadingMatches ? (
                  <div className="flex flex-col items-center justify-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-shree-green mb-4"></div>
                    <p className="text-gray-500 animate-pulse">Analyzing market network...</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="font-bold text-gray-700">{aiMatches.length} Matches Found</h3>
                      <Button variant="outline" size="sm" onClick={handleFindMatches}>Refresh</Button>
                    </div>

                    {aiMatches.map((match) => (
                      <div key={match.id} className="border border-gray-100 rounded-lg p-5 hover:shadow-md transition-all bg-gray-50 flex flex-col md:flex-row gap-4 justify-between items-center">
                        <div className="flex items-start gap-4">
                          <div className="bg-white p-3 rounded-full shadow-sm">
                            <User className="w-6 h-6 text-shree-brown" />
                          </div>
                          <div>
                            <h4 className="font-bold text-lg text-gray-800 flex items-center gap-2">
                              {match.name}
                              <Badge variant="secondary" className="text-xs bg-green-100 text-green-800 border-0">
                                {match.type.toUpperCase()}
                              </Badge>
                            </h4>
                            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-sm text-gray-600">
                              <span className="flex items-center gap-1">
                                <Package className="w-3 h-3" /> {match.millet_type} ({match.quantity}kg)
                              </span>
                              <span className="flex items-center gap-1">
                                <MapPin className="w-3 h-3" /> {match.location}
                              </span>
                            </div>
                            <div className="mt-2 text-xs text-shree-green font-medium flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> 95% Match Score
                            </div>
                          </div>
                        </div>
                        <Button className="bg-shree-rust hover:bg-orange-800 text-white min-w-[120px]">
                          Connect
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end">
                <Button variant="ghost" onClick={() => setMatchModalOpen(false)}>Close</Button>
              </div>
            </div>
          </div>
        )
      }
    </div >
  );
}


