// src/data/milletData.js
import Foxtail from "../assets/foxtail.jpg";
import PearlMillet from "../assets/PearlMillet.jpg";
import FingerMillet from "../assets/FingerMillet.jpg";
import LittleMillet from "../assets/LittleMillet.jpg";
import Jowar from "../assets/Jowar.jpg";
import Barnyard from "../assets/Barnyard.jpg";
import KodoMillet from "../assets/KodoMillet.jpg";
import ProsoMillet from "../assets/ProsoMillet.jpg";
import BrownTop from "../assets/BrownTopImage.jpg";
export const milletData = [
  {
    name: "Foxtail Millet (Kangni)",
    sub: "Foxtail Millet (Kangni)",
    image: Foxtail,
    benefits: [
      "Rich in calcium and iron",
      "Helps control blood sugar",
      "Good for heart health",
      "High in dietary fiber"
    ],
    nutrition: {
      protein: "12.3g",
      fiber: "8g",
      iron: "2.8mg",
      calcium: "31mg"
    }
  },
  {
    name: "Pearl Millet (Bajra)",
    sub: "Pearl Millet (Bajra)",
    image: PearlMillet,
    benefits: [
      "Excellent for winter",
      "Improves digestion",
      "Rich in magnesium",
      "Helps in weight loss"
    ],
    nutrition: {
      protein: "11.6g",
      fiber: "8.5g",
      iron: "8mg",
      calcium: "42mg"
    }
  },
  {
    name: "Finger Millet (Ragi)",
    sub: "Finger Millet (Ragi)",
    image: FingerMillet,
    benefits: [
      "Highest calcium content",
      "Great for bone health",
      "Natural relaxant",
      "Good for diabetics"
    ],
    nutrition: {
      protein: "7.3g",
      fiber: "11.5g",
      iron: "3.9mg",
      calcium: "344mg"
    }
  },
  {
    name: "Little Millet (Kutki)",
    sub: "Little Millet (Kutki)",
    image: LittleMillet,
    benefits: [
      "Rich in B vitamins",
      "Supports weight management",
      "Low glycemic index",
      "Good for PCOS"
    ],
    nutrition: {
      protein: "10.1g",
      fiber: "7.6g",
      iron: "9.3mg",
      calcium: "17mg"
    }
  },
  {
    name: "Sorghum (Jowar)",
    sub: "Sorghum (Jowar)",
    image: Jowar,
    benefits: [
      "Gluten-free",
      "Rich in antioxidants",
      "Controls cholesterol",
      "Promotes heart health"
    ],
    nutrition: {
      protein: "10.4g",
      fiber: "10.2g",
      iron: "4.1mg",
      calcium: "25mg"
    }
  },
  {
    name: "Barnyard Millet (Sanwa)",
    sub: "Barnyard Millet (Sanwa)",
    image: Barnyard,
    benefits: [
      "Fastest growing millet",
      "Good for fasting",
      "Low calorie content",
      "Controls diabetes"
    ],
    nutrition: {
      protein: "11.2g",
      fiber: "13.6g",
      iron: "5mg",
      calcium: "20mg"
    }
  },
  {
    name: "Kodo Millet (Kodra)",
    sub: "Kodo Millet (Kodra)",
    image: KodoMillet,
    benefits: [
      "High in antioxidants",
      "Strengthens nervous system",
      "Good for elderly",
      "Manages obesity"
    ],
    nutrition: {
      protein: "8.3g",
      fiber: "9g",
      iron: "0.5mg",
      calcium: "27mg"
    }
  },
  {
    name: "Proso Millet (Chena)",
    sub: "Proso Millet (Chena)",
    image: ProsoMillet,
    benefits: [
      "High in lecithin",
      "Supports neural health",
      "Energy booster",
      "Improves memory"
    ],
    nutrition: {
      protein: "12.5g",
      fiber: "8.5g",
      iron: "3mg",
      calcium: "14mg"
    }
  },
  {
    name: "Brown Top Millet",
    sub: "Brown Top Millet",
    image: BrownTop,
    benefits: [
      "Rare millet variety",
      "High mineral content",
      "Drought resistant",
      "Nutritionally dense"
    ],
    nutrition: {
      protein: "11.5g",
      fiber: "12.5g",
      iron: "5mg",
      calcium: "17mg"
    }
  }
  // add more millet objects here as needed
];

export const milletTypes = milletData.map((millet) => ({
  value: millet.name.toLowerCase().replace(/\\s+/g, '_').replace(/[()]/g, ''),
  label: millet.sub
}));

