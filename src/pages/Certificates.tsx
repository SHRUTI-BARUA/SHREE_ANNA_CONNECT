import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Award, CheckCircle, Calendar, FileText, ShieldCheck } from "lucide-react";
import { format } from "date-fns";

// TypeScript types
type ParametersTested = {
  moisture_content?: number;
  protein_content?: number;
};

type Certificate = {
  id: number;
  certificate_number: string;
  grade_assigned?: string;
  testing_date: string;
  testing_agency: string;
  organic_certified?: boolean;
  parameters_tested?: ParametersTested;
  blockchain_hash?: string;
  certificate_url?: string;
  image_url?: string;
};

export default function Certificates() {
  // Fetch certificates using React Query
  const { data: certificates = [], isLoading } = useQuery<Certificate[]>({
    queryKey: ["certificates"],
    queryFn: async () => {
      // Return beautiful rich mock data with specific agricultural certificate placeholder images
      return [
        {
          id: 1,
          certificate_number: "QAC-2024-8891",
          grade_assigned: "Premium",
          testing_date: "2024-03-10",
          testing_agency: "AgriCert India",
          organic_certified: true,
          parameters_tested: { moisture_content: 10.2, protein_content: 11.5 },
          blockchain_hash: "0x8faA...9b2C",
          image_url: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=500&q=80",
        },
        {
          id: 2,
          certificate_number: "ORG-MH-2024",
          grade_assigned: "Grade A",
          testing_date: "2024-02-15",
          testing_agency: "Organic Standards Board",
          organic_certified: true,
          parameters_tested: { moisture_content: 11.0, protein_content: 10.8 },
          blockchain_hash: "0x1bCc...3d4A",
          image_url: "https://images.unsplash.com/photo-1606326608606-aa0b62935f2b?w=500&q=80",
        },
        {
          id: 3,
          certificate_number: "STD-2023-4552",
          grade_assigned: "Grade B",
          testing_date: "2023-11-20",
          testing_agency: "FSSAI Regional Lab",
          organic_certified: false,
          parameters_tested: { moisture_content: 12.5, protein_content: 9.4 },
          blockchain_hash: "0x4eAa...7f9D",
          image_url: "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=500&q=80",
        }
      ];
    },
    initialData: [],
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-green-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Quality Certificates</h1>
          <p className="text-gray-600">View quality certifications, immutability hashes, and traceability records.</p>
        </div>

        {/* Loading State */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-96 bg-gray-200 rounded-xl animate-pulse"
              />
            ))}
          </div>
        ) : certificates.length === 0 ? (
          <div className="text-center py-20">
            <Award className="w-24 h-24 mx-auto text-gray-300 mb-4" />
            <h3 className="text-2xl font-semibold text-gray-700 mb-2">No certificates yet</h3>
            <p className="text-gray-500">Quality certificates will appear here</p>
          </div>
        ) : (
          // Certificates Grid
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {certificates.map((cert) => (
              <Card key={cert.id} className="hover:shadow-xl transition-all hover:-translate-y-1 overflow-hidden group">
                <div className="h-48 relative overflow-hidden">
                  <img
                    src={cert.image_url}
                    alt="Certificate"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                  <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
                    <span className="text-white font-bold text-lg drop-shadow-md flex items-center gap-1">
                      <ShieldCheck className="w-5 h-5 text-green-400" />
                      {cert.testing_agency}
                    </span>
                  </div>
                </div>

                <CardHeader className="bg-gradient-to-r from-gray-50 to-white border-b py-4">
                  <CardTitle className="flex flex-col gap-1">
                    <div className="flex justify-between items-center w-full">
                      <span className="text-sm text-gray-500 font-normal flex items-center gap-1"><Award className="w-4 h-4 text-amber-500" /> ID: {cert.certificate_number}</span>
                      <Badge className={`${cert.grade_assigned === 'Premium' ? 'bg-amber-500 hover:bg-amber-600' : 'bg-blue-500 hover:bg-blue-600'} text-white`}>
                        {cert.grade_assigned?.toUpperCase() || "N/A"}
                      </Badge>
                    </div>
                  </CardTitle>
                </CardHeader>

                <CardContent className="p-5">
                  <div className="space-y-4">
                    {/* Testing Date */}
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500 flex items-center gap-1"><Calendar className="w-4 h-4" /> Tested On</span>
                      <span className="text-sm font-medium text-gray-700">
                        {cert.testing_date ? format(new Date(cert.testing_date), "MMM d, yyyy") : "N/A"}
                      </span>
                    </div>

                    {/* Organic Certified */}
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">Status</span>
                      {cert.organic_certified ? (
                        <Badge variant="outline" className="border-green-500 text-green-700 bg-green-50"><CheckCircle className="w-3 h-3 mr-1" /> 100% Organic</Badge>
                      ) : (
                        <Badge variant="outline" className="text-gray-500">Standard Category</Badge>
                      )}
                    </div>

                    {/* Parameters Tested */}
                    {cert.parameters_tested && (
                      <div className="pt-3 border-t">
                        <p className="text-xs text-brand-green font-semibold mb-2 uppercase tracking-wide">Lab Analysis Params:</p>
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          {cert.parameters_tested.moisture_content !== undefined && (
                            <div className="bg-blue-50 p-2 rounded-md">
                              <span className="block text-xs text-blue-600 uppercase mb-0.5">Moisture</span>
                              <span className="font-bold text-blue-900">{cert.parameters_tested.moisture_content}%</span>
                            </div>
                          )}
                          {cert.parameters_tested.protein_content !== undefined && (
                            <div className="bg-amber-50 p-2 rounded-md">
                              <span className="block text-xs text-amber-600 uppercase mb-0.5">Protein</span>
                              <span className="font-bold text-amber-900">{cert.parameters_tested.protein_content}%</span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Blockchain Hash */}
                    {cert.blockchain_hash && (
                      <div className="pt-3 border-t flex flex-col items-center">
                        <span className="text-[10px] text-gray-400 uppercase tracking-widest mb-1">Blockchain Verification Hash</span>
                        <code className="text-xs bg-gray-100 text-gray-600 px-3 py-1 rounded w-full text-center truncate">
                          {cert.blockchain_hash}
                        </code>
                      </div>
                    )}

                    {/* Certificate URL */}
                    <Button variant="outline" className="w-full mt-2 font-semibold text-brand-green border-brand-green hover:bg-brand-green hover:text-white transition-colors">
                      <FileText className="w-4 h-4 mr-2" />
                      Download Original PDF
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
