import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";

export default function PreBookModal({ open, setOpen, product, userId }) {
  const [kg, setKg] = useState(1);
  const [coins, setCoins] = useState(0);
  const [loading, setLoading] = useState(false);

  if (!open || !product) return null;

  // Fetch coin balance of user
  useEffect(() => {
    if (userId) {
      supabase
        .from("profiles")
        .select("coins")
        .eq("id", userId)
        .single()
        .then(({ data }) => setCoins(data?.coins ?? 0));
    }
  }, [userId]);

  const price = product.price_per_kg * kg;

  // -------------------------------
  // PRE-BOOK WITHOUT PAYMENT
  // -------------------------------
  const placePrebook = async () => {
    setLoading(true);

    const { error } = await supabase.from("prebookings").insert([
      {
        buyer_id: userId,
        product_id: product.id,
        prebook_quantity: kg,
        status: "pending",
      },
    ]);

    setLoading(false);

    if (error) {
      console.log(error);
      return alert("Failed to pre-book");
    }

    alert("Pre-booking placed! Seller will confirm.");
    setOpen(false);
  };

  // -------------------------------
  // PAY WITH COINS
  // -------------------------------
  const payWithCoins = async () => {
    if (coins < price) return alert("Not enough coins!");

    setLoading(true);

    // 1. Insert prebook with paid status
    const { error: preErr } = await supabase.from("prebookings").insert([
      {
        buyer_id: userId,
        product_id: product.id,
        prebook_quantity: kg,
        status: "paid",
      },
    ]);

    if (preErr) {
      setLoading(false);
      return alert("Pre-booking failed!");
    }

    // 2. Deduct coins
    await supabase
      .from("profiles")
      .update({ coins: coins - price })
      .eq("id", userId);

    setLoading(false);
    alert("Pre-booking completed with coins!");
    setOpen(false);
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
      <div className="bg-white p-6 rounded-lg w-[380px]">

        <h2 className="text-xl font-bold mb-3">
          Pre-Book: {product.title}
        </h2>

        {/* Quantity */}
        <label className="block mb-1 text-sm font-medium">Quantity (kg)</label>
        <input
          type="number"
          value={kg}
          min={1}
          className="border p-2 rounded w-full mb-4"
          onChange={e => setKg(Number(e.target.value))}
        />

        {/* Price */}
        <div className="p-3 bg-gray-100 rounded mb-4">
          <p className="text-sm">
            Price per kg: <b>₹{product.price_per_kg}</b>
          </p>
          <p className="text-sm">
            Total: <b>₹{price}</b>
          </p>
          <p className="text-sm">
            Your Coins: <b>{coins}</b>
          </p>
        </div>

        {/* PAY WITH COINS */}
        <Button
          disabled={loading}
          onClick={payWithCoins}
          className="bg-green-600 text-white w-full mb-2"
        >
          Pay with Coins (₹{price})
        </Button>

        {/* PREBOOK WITHOUT PAY */}
        <Button
          disabled={loading}
          onClick={placePrebook}
          className="bg-blue-600 text-white w-full mb-2"
        >
          Pre-Book Without Payment
        </Button>

        <Button
          variant="outline"
          onClick={() => setOpen(false)}
          className="w-full mt-2"
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}