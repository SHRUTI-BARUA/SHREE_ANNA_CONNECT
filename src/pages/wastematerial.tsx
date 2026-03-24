import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ExternalLink, Factory } from "lucide-react";
import { useTranslation } from "react-i18next";

interface Startup {
  id: string;
  name: string;
  description: string;
  keyPoints?: string[];
  website?: string;
  wasteMaterials: string[]; // materials they use
}

export default function WasteIndustries() {
  const [startups, setStartups] = useState<Startup[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const { t } = useTranslation();

  useEffect(() => {
    async function fetchStartups() {
      // Load from cache first
      const cached = localStorage.getItem("wasteStartups");
      if (cached) setStartups(JSON.parse(cached));

      try {
        const response = await fetch(
          "https://raw.githubusercontent.com/snehasinghals/wasteindustries/refs/heads/main/waste.json"
        );
        if (!response.ok) throw new Error("Failed to fetch startups");
        const data: Startup[] = await response.json();
        setStartups(data);
        localStorage.setItem("wasteStartups", JSON.stringify(data));
      } catch (error) {
        console.error("Error fetching startups:", error);
      }
    }

    fetchStartups();
  }, []);

  const filteredStartups = startups.filter((startup) =>
    searchTerm
      ? startup.wasteMaterials.some((material) =>
          material.toLowerCase().includes(searchTerm.toLowerCase())
        )
      : true
  );

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-amber-50 p-4 md:p-8">
//       <div className="max-w-7xl mx-auto">
//         {/* Header */}
//         <div className="mb-8 flex items-center gap-4">
//           <div className="p-3 bg-gradient-to-r from-green-500 to-green-600 rounded-xl">
//             <Factory className="w-8 h-8 text-white" />
//           </div>
//           <div>
//             <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
//               {t("wasteIndustries.title", "Waste Material Startups & Industries")}
//             </h1>
//             <p className="text-lg text-gray-600">
//               {t(
//                 "wasteIndustries.subtitle",
//                 "Find startups and industries converting waste into value-added products"
//               )}
//             </p>
//           </div>
//         </div>

//         {/* Search */}
//         <Input
//           placeholder={t(
//             "wasteIndustries.searchPlaceholder",
//             "Enter waste material (e.g., rice husk, plastic, organic waste)"
//           )}
//           value={searchTerm}
//           onChange={(e) => setSearchTerm(e.target.value)}
//           className="mb-8 h-12"
//         />

//         {/* Stats */}
//         <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
//           <Card>
//             <CardContent className="p-4 text-center">
//               <p className="text-3xl font-bold text-green-600">{startups.length}</p>
//               <p className="text-sm text-gray-600">{t("wasteIndustries.stats.totalStartups", "Total Startups")}</p>
//             </CardContent>
//           </Card>
//         </div>

//         {/* Startups List */}
//         <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//           {filteredStartups.map((startup) => (
//             <Card key={startup.id} className="shadow-lg hover:shadow-xl transition-shadow">
//               <CardHeader className="bg-gradient-to-r from-green-50 to-green-100">
//                 <div className="flex items-start justify-between">
//                   <div className="flex-1 text-left">
//                     <CardTitle className="text-lg mb-2">{startup.name}</CardTitle>
//                     <div className="flex flex-wrap gap-2">
//                       {startup.wasteMaterials.map((wm, i) => (
//                         <Badge key={i} className="bg-green-100 text-green-800">
//                           {wm}
//                         </Badge>
//                       ))}
//                     </div>
//                   </div>
//                 </div>
//               </CardHeader>

//               <CardContent className="p-6 text-left">
//                 <p className="text-gray-700 mb-4">{startup.description}</p>

//                 {startup.keyPoints?.length > 0 && (
//                   <div className="mb-4">
//                     <h4 className="font-semibold text-sm text-gray-700 mb-2">
//                       {t("wasteIndustries.card.keyPoints", "Key Points")}
//                     </h4>
//                     <ul className="space-y-1">
//                       {startup.keyPoints.map((point, i) => (
//                         <li key={i} className="text-sm text-gray-600 flex gap-2">
//                           <span className="text-green-600 mt-0.5">✓</span>
//                           <span>{point}</span>
//                         </li>
//                       ))}
//                     </ul>
//                   </div>
//                 )}

//                 <div className="flex justify-start">
//                   {startup.website ? (
//                     <a
//                       href={startup.website}
//                       target="_blank"
//                       rel="noopener noreferrer"
//                       className="w-full"
//                     >
//                       <Button className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 w-full flex items-center justify-center">
//                         <ExternalLink className="w-4 h-4 mr-2" />
//                         {t("wasteIndustries.card.visitWebsite", "Visit Website")}
//                       </Button>
//                     </a>
//                   ) : (
//                     <Button
                      
//                       className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 w-full flex items-center justify-center"
//                     >
//                       {t("wasteIndustries.card.visitWebsite", "Visit Website")}
//                     </Button>
//                   )}
//                 </div>
//               </CardContent>
//             </Card>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
return (
  <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-green-50 p-4 md:p-8">
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8 flex items-center gap-4">
        <div className="p-3 bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl">
          <Factory className="w-8 h-8 text-white" />
        </div>
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
            {t("wasteIndustries.title", "Waste Material Startups & Industries")}
          </h1>
          <p className="text-lg text-gray-600">
            {t(
              "wasteIndustries.subtitle",
              "Find startups and industries converting waste into value-added products"
            )}
          </p>
        </div>
      </div>

      {/* Search */}
      <Input
        placeholder={t(
          "wasteIndustries.searchPlaceholder",
          "Enter waste material (e.g., rice husk, plastic, organic waste)"
        )}
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="mb-8 h-12"
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-orange-600">{startups.length}</p>
            <p className="text-sm text-gray-600">
              {t("wasteIndustries.stats.totalStartups", "Total Startups")}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Startups List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredStartups.map((startup) => (
          <Card key={startup.id} className="shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="bg-gradient-to-r from-orange-50 to-amber-50">
              <div className="flex items-start justify-between">
                <div className="flex-1 text-left">
                  <CardTitle className="text-lg mb-2">{startup.name}</CardTitle>
                  <div className="flex flex-wrap gap-2">
                    {startup.wasteMaterials.map((wm, i) => (
                      <Badge key={i} className="bg-green-100 text-green-800">
                        {wm}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-6 text-left">
              <p className="text-gray-700 mb-4">{startup.description}</p>

              {startup.keyPoints?.length > 0 && (
                <div className="mb-4">
                  <h4 className="font-semibold text-sm text-gray-700 mb-2">
                    {t("wasteIndustries.card.keyPoints", "Key Points")}
                  </h4>
                  <ul className="space-y-1">
                    {startup.keyPoints.map((point, i) => (
                      <li key={i} className="text-sm text-gray-600 flex gap-2">
                        <span className="text-green-600 mt-0.5">✓</span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Uniform Visit Button
              <div className="flex justify-start w-full">
                <Button
                  className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 w-full flex items-center justify-center"
                  disabled={!startup.website}
                  onClick={() => {
                    if (startup.website) {
                      window.open(startup.website, "_blank", "noopener,noreferrer");
                    }
                  }}
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  {t("wasteIndustries.card.visitWebsite", "Visit Website")}
                </Button>
              </div> */}
              {/* Uniform Visit Button */}
<div className="flex justify-start w-full">
  <Button
    className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 w-full flex items-center justify-center"
    onClick={() => {
      if (startup.website) {
        window.open(startup.website, "_blank", "noopener,noreferrer");
      }
    }}
  >
    <ExternalLink className="w-4 h-4 mr-2" />
    {t("wasteIndustries.card.visitWebsite", "Visit Website")}
  </Button>
</div>

            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  </div>
);

}
