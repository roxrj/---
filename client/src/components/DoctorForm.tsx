import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { toast } from "sonner";
import { IRAQI_GOVERNORATES, MEDICAL_SPECIALTIES, WORKING_DAYS } from "@shared/constants";
import { Doctor } from "@shared/types";

const doctorFormSchema = z.object({
  name: z.string().min(1, "الاسم مطلوب"),
  specialty: z.string().min(1, "التخصص مطلوب"),
  governorate: z.string().min(1, "المحافظة مطلوبة"),
  location: z.string().min(1, "المكان مطلوب"),
  workingHoursFrom: z.string().min(1, "وقت البداية مطلوب"),
  workingHoursTo: z.string().min(1, "وقت النهاية مطلوب"),
  workingDays: z.array(z.string()).min(1, "اختر يوماً واحداً على الأقل"),
  phone: z.string().optional(),
  email: z.string().email("بريد إلكتروني غير صحيح").optional().or(z.literal("")),
});

type DoctorFormValues = z.infer<typeof doctorFormSchema>;

interface DoctorFormProps {
  initialData?: Doctor;
  onSuccess?: () => void;
}

export default function DoctorForm({ initialData, onSuccess }: DoctorFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<DoctorFormValues>({
    resolver: zodResolver(doctorFormSchema),
    defaultValues: {
      name: initialData?.name || "",
      specialty: initialData?.specialty || "",
      governorate: initialData?.governorate || "",
      location: initialData?.location || "",
      workingHoursFrom: initialData
        ? JSON.parse(initialData.workingHours).from
        : "",
      workingHoursTo: initialData
        ? JSON.parse(initialData.workingHours).to
        : "",
      workingDays: initialData
        ? JSON.parse(initialData.workingDays)
        : [],
      phone: initialData?.phone || "",
      email: initialData?.email || "",
    },
  });

  const createMutation = trpc.doctors.create.useMutation();
  const updateMutation = trpc.doctors.update.useMutation();

  const onSubmit = async (values: DoctorFormValues) => {
    setIsSubmitting(true);
    try {
      const workingHours = JSON.stringify({
        from: values.workingHoursFrom,
        to: values.workingHoursTo,
      });
      const workingDays = JSON.stringify(values.workingDays);

      if (initialData) {
        await updateMutation.mutateAsync({
          id: initialData.id,
          data: {
            name: values.name,
            specialty: values.specialty,
            governorate: values.governorate,
            location: values.location,
            workingHours,
            workingDays,
            phone: values.phone || undefined,
            email: values.email || undefined,
          },
        });
        toast.success("تم تحديث بيانات الطبيب بنجاح");
      } else {
        await createMutation.mutateAsync({
          name: values.name,
          specialty: values.specialty,
          governorate: values.governorate,
          location: values.location,
          workingHours,
          workingDays,
          phone: values.phone || undefined,
          email: values.email || undefined,
        });
        toast.success("تم إضافة الطبيب بنجاح");
      }
      onSuccess?.();
    } catch (error) {
      toast.error("حدث خطأ، حاول مرة أخرى");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        {/* Name */}
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>الاسم الكامل</FormLabel>
              <FormControl>
                <Input placeholder="د. أحمد محمد" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Specialty */}
        <FormField
          control={form.control}
          name="specialty"
          render={({ field }) => (
            <FormItem>
              <FormLabel>التخصص</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر التخصص" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {MEDICAL_SPECIALTIES.map((spec) => (
                    <SelectItem key={spec} value={spec}>
                      {spec}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Governorate */}
        <FormField
          control={form.control}
          name="governorate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>المحافظة</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر المحافظة" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {IRAQI_GOVERNORATES.map((gov) => (
                    <SelectItem key={gov} value={gov}>
                      {gov}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Location */}
        <FormField
          control={form.control}
          name="location"
          render={({ field }) => (
            <FormItem>
              <FormLabel>المكان (العيادة/المستشفى والعنوان)</FormLabel>
              <FormControl>
                <Input placeholder="عيادة النور - شارع الرشيد" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Working Hours */}
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="workingHoursFrom"
            render={({ field }) => (
              <FormItem>
                <FormLabel>وقت البداية</FormLabel>
                <FormControl>
                  <Input type="time" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="workingHoursTo"
            render={({ field }) => (
              <FormItem>
                <FormLabel>وقت النهاية</FormLabel>
                <FormControl>
                  <Input type="time" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Working Days */}
        <FormField
          control={form.control}
          name="workingDays"
          render={({ field }) => (
            <FormItem>
              <FormLabel>أيام الدوام</FormLabel>
              <div className="grid grid-cols-2 gap-3 mt-2">
                {WORKING_DAYS.map((day) => (
                  <FormItem key={day} className="flex items-center space-x-2">
                    <FormControl>
                      <Checkbox
                        checked={field.value.includes(day)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            field.onChange([...field.value, day]);
                          } else {
                            field.onChange(
                              field.value.filter((d) => d !== day)
                            );
                          }
                        }}
                      />
                    </FormControl>
                    <FormLabel className="font-normal cursor-pointer">
                      {day}
                    </FormLabel>
                  </FormItem>
                ))}
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Phone */}
        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>رقم الهاتف (اختياري)</FormLabel>
              <FormControl>
                <Input placeholder="07700000000" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Email */}
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>البريد الإلكتروني (اختياري)</FormLabel>
              <FormControl>
                <Input type="email" placeholder="doctor@example.com" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Submit Button */}
        <div className="flex gap-2 justify-end pt-4">
          <Button
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? "جاري الحفظ..."
              : initialData
              ? "تحديث البيانات"
              : "إضافة الطبيب"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
