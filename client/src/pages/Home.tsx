import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Star, MapPin, Clock, Calendar, Phone, Mail, Search } from "lucide-react";
import { IRAQI_GOVERNORATES, MEDICAL_SPECIALTIES } from "@shared/constants";
import DoctorCard from "@/components/DoctorCard";

export default function Home() {
  const [governorate, setGovernorate] = useState<string>("");
  const [specialty, setSpecialty] = useState<string>("");
  const [searchLocation, setSearchLocation] = useState<string>("");
  const [searchName, setSearchName] = useState<string>("");

  const { data: doctors = [], isLoading } = trpc.doctors.list.useQuery({
    governorate: governorate || undefined,
    specialty: specialty || undefined,
    location: searchLocation || undefined,
  });

  const filteredDoctors = useMemo(() => {
    return doctors.filter((doctor) =>
      doctor.name.toLowerCase().includes(searchName.toLowerCase())
    );
  }, [doctors, searchName]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      {/* Header Section */}
      <div className="border-b border-slate-200 bg-white/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col gap-2 mb-6">
            <h1 className="text-4xl font-bold text-slate-900">دليل الأطباء</h1>
            <p className="text-lg text-slate-600">ابحث عن أفضل الأطباء والمتخصصين في العراق</p>
          </div>

          {/* Search and Filter Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
            {/* Search by Name */}
            <div className="relative lg:col-span-2">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <Input
                placeholder="ابحث عن الطبيب..."
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                className="pl-10 bg-white border-slate-200"
              />
            </div>

            {/* Governorate Filter */}
            <Select value={governorate || "all"} onValueChange={(val) => setGovernorate(val === "all" ? "" : val)}>
              <SelectTrigger className="bg-white border-slate-200">
                <SelectValue placeholder="اختر المحافظة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع المحافظات</SelectItem>
                {IRAQI_GOVERNORATES.map((gov) => (
                  <SelectItem key={gov} value={gov}>
                    {gov}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Specialty Filter */}
            <Select value={specialty || "all"} onValueChange={(val) => setSpecialty(val === "all" ? "" : val)}>
              <SelectTrigger className="bg-white border-slate-200">
                <SelectValue placeholder="اختر التخصص" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع التخصصات</SelectItem>
                {MEDICAL_SPECIALTIES.map((spec) => (
                  <SelectItem key={spec} value={spec}>
                    {spec}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Location Search */}
            <div>
              <Input
                placeholder="ابحث عن المكان..."
                value={searchLocation}
                onChange={(e) => setSearchLocation(e.target.value)}
                className="bg-white border-slate-200"
              />
            </div>
          </div>

          {/* Active Filters Display */}
          {(governorate || specialty || searchLocation || searchName) && (
            <div className="mt-4 flex flex-wrap gap-2">
              {governorate && (
                <Badge variant="secondary" className="cursor-pointer" onClick={() => setGovernorate("")}>
                  {governorate} ✕
                </Badge>
              )}
              {specialty && (
                <Badge variant="secondary" className="cursor-pointer" onClick={() => setSpecialty("")}>
                  {specialty} ✕
                </Badge>
              )}
              {searchLocation && (
                <Badge variant="secondary" className="cursor-pointer" onClick={() => setSearchLocation("")}>
                  المكان: {searchLocation} ✕
                </Badge>
              )}
              {searchName && (
                <Badge variant="secondary" className="cursor-pointer" onClick={() => setSearchName("")}>
                  البحث: {searchName} ✕
                </Badge>
              )}
              {(governorate || specialty || searchLocation || searchName) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setGovernorate("");
                    setSpecialty("");
                    setSearchLocation("");
                    setSearchName("");
                  }}
                  className="text-blue-600 hover:text-blue-700"
                >
                  مسح الكل
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Results Section */}
      <div className="container mx-auto px-4 py-12">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="space-y-4">
                <Skeleton className="h-64 rounded-lg" />
              </div>
            ))}
          </div>
        ) : filteredDoctors.length === 0 ? (
          <div className="text-center py-16">
            <div className="mb-4">
              <Search className="h-16 w-16 text-slate-300 mx-auto" />
            </div>
            <h3 className="text-2xl font-semibold text-slate-900 mb-2">لا توجد نتائج</h3>
            <p className="text-slate-600 mb-6">حاول تغيير معايير البحث والفلترة</p>
            <Button
              onClick={() => {
                setGovernorate("");
                setSpecialty("");
                setSearchLocation("");
                setSearchName("");
              }}
              variant="outline"
            >
              إعادة تعيين الفلاتر
            </Button>
          </div>
        ) : (
          <>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-semibold text-slate-900">
                النتائج ({filteredDoctors.length})
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredDoctors.map((doctor) => (
                <DoctorCard key={doctor.id} doctor={doctor} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
