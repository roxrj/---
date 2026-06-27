import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Star, MapPin, Clock, Calendar, Phone, Mail } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Doctor } from "@shared/types";

interface DoctorCardProps {
  doctor: Doctor;
}

export default function DoctorCard({ doctor }: DoctorCardProps) {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState("");
  const [visitorName, setVisitorName] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const { data: ratings, refetch: refetchRatings } = trpc.doctors.getRatings.useQuery(doctor.id);
  const addRatingMutation = trpc.doctors.addRating.useMutation({
    onSuccess: () => {
      setRating(0);
      setComment("");
      setVisitorName("");
      setIsOpen(false);
      refetchRatings();
    },
    onError: () => {
      alert("حدث خطأ في إضافة التقييم");
    },
  });

  const handleSubmitRating = () => {
    if (rating === 0) return;
    addRatingMutation.mutate({
      doctorId: doctor.id,
      rating,
      comment: comment || undefined,
      visitorName: visitorName || undefined,
    });
  };

  const workingHours = JSON.parse(doctor.workingHours);
  const workingDays = JSON.parse(doctor.workingDays);
  const averageRating = ratings?.averageRating || 0;
  const ratingCount = ratings?.ratingCount || 0;

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-300 border-slate-200">
      {/* Header with specialty badge */}
      <CardHeader className="pb-3 bg-gradient-to-r from-blue-50 to-slate-50 border-b border-slate-100">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <CardTitle className="text-xl text-slate-900 mb-1">{doctor.name}</CardTitle>
            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
              {doctor.specialty}
            </Badge>
          </div>
        </div>
      </CardHeader>

      {/* Content */}
      <CardContent className="pt-4 space-y-4">
        {/* Governorate */}
        <div className="flex items-center gap-2 text-sm">
          <MapPin className="h-4 w-4 text-blue-600 flex-shrink-0" />
          <span className="text-slate-700">{doctor.governorate}</span>
        </div>

        {/* Location */}
        <div className="flex items-start gap-2 text-sm">
          <MapPin className="h-4 w-4 text-slate-400 flex-shrink-0 mt-0.5" />
          <span className="text-slate-600 line-clamp-2">{doctor.location}</span>
        </div>

        {/* Working Hours */}
        <div className="flex items-center gap-2 text-sm">
          <Clock className="h-4 w-4 text-slate-400 flex-shrink-0" />
          <span className="text-slate-600">
            {workingHours.from} - {workingHours.to}
          </span>
        </div>

        {/* Working Days */}
        <div className="flex items-start gap-2 text-sm">
          <Calendar className="h-4 w-4 text-slate-400 flex-shrink-0 mt-0.5" />
          <span className="text-slate-600">{workingDays.join("، ")}</span>
        </div>

        {/* Contact Info */}
        <div className="space-y-2 pt-2 border-t border-slate-100">
          {doctor.phone && (
            <div className="flex items-center gap-2 text-sm">
              <Phone className="h-4 w-4 text-slate-400 flex-shrink-0" />
              <a href={`tel:${doctor.phone}`} className="text-blue-600 hover:underline">
                {doctor.phone}
              </a>
            </div>
          )}
          {doctor.email && (
            <div className="flex items-center gap-2 text-sm">
              <Mail className="h-4 w-4 text-slate-400 flex-shrink-0" />
              <a href={`mailto:${doctor.email}`} className="text-blue-600 hover:underline">
                {doctor.email}
              </a>
            </div>
          )}
        </div>

        {/* Rating Section */}
        <div className="pt-3 border-t border-slate-100">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="flex gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < Math.round(averageRating)
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-slate-300"
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm font-semibold text-slate-900">
                {averageRating.toFixed(1)}
              </span>
              <span className="text-xs text-slate-500">({ratingCount})</span>
            </div>
          </div>

          {/* Add Rating Dialog */}
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="w-full">
                أضف تقييماً
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>قيّم {doctor.name}</DialogTitle>
                <DialogDescription>
                  شارك تجربتك مع هذا الطبيب لمساعدة الآخرين
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                {/* Star Rating */}
                <div>
                  <Label className="mb-2 block">التقييم</Label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoveredRating(star)}
                        onMouseLeave={() => setHoveredRating(0)}
                        className="transition-transform hover:scale-110"
                      >
                        <Star
                          className={`h-8 w-8 ${
                            star <= (hoveredRating || rating)
                              ? "fill-yellow-400 text-yellow-400"
                              : "text-slate-300"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Visitor Name */}
                <div>
                  <Label htmlFor="visitor-name">الاسم (اختياري)</Label>
                  <Input
                    id="visitor-name"
                    placeholder="اسمك"
                    value={visitorName}
                    onChange={(e) => setVisitorName(e.target.value)}
                  />
                </div>

                {/* Comment */}
                <div>
                  <Label htmlFor="comment">التعليق (اختياري)</Label>
                  <Textarea
                    id="comment"
                    placeholder="شارك رأيك..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    rows={4}
                  />
                </div>
              </div>

              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setIsOpen(false)}>
                  إلغاء
                </Button>
                <Button
                  onClick={handleSubmitRating}
                  disabled={rating === 0 || addRatingMutation.isPending}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {addRatingMutation.isPending ? "جاري الإرسال..." : "إرسال التقييم"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardContent>
    </Card>
  );
}
