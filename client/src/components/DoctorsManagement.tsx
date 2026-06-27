import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Edit2, Trash2, AlertCircle } from "lucide-react";
import DoctorForm from "@/components/DoctorForm";
import { Doctor } from "@shared/types";

export default function DoctorsManagement() {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [deletingDoctorId, setDeletingDoctorId] = useState<number | null>(null);

  const { data: doctors = [], isLoading, refetch } = trpc.doctors.list.useQuery({});
  const deleteMutation = trpc.doctors.delete.useMutation({
    onSuccess: () => {
      setDeletingDoctorId(null);
      refetch();
    },
  });

  const handleDeleteConfirm = () => {
    if (deletingDoctorId) {
      deleteMutation.mutate(deletingDoctorId);
    }
  };

  const doctorToDelete = doctors.find(d => d.id === deletingDoctorId);

  return (
    <div className="space-y-6">
      {/* Add Doctor Button */}
      <div className="flex justify-end">
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              اضافة طبيب جديد
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>اضافة طبيب جديد</DialogTitle>
              <DialogDescription>
                ادخل بيانات الطبيب الجديد بشكل صحيح
              </DialogDescription>
            </DialogHeader>
            <DoctorForm
              onSuccess={() => {
                setIsAddOpen(false);
                refetch();
              }}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Doctors Table */}
      <Card>
        <CardHeader>
          <CardTitle>قائمة الاطباء</CardTitle>
          <CardDescription>
            ادارة بيانات الاطباء - تعديل او حذف
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : doctors.length === 0 ? (
            <div className="text-center py-8">
              <AlertCircle className="h-12 w-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-600">لا توجد اطباء مسجلين حاليا</p>
              <p className="text-sm text-slate-500 mt-1">ابدا باضافة طبيب جديد</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>الاسم</TableHead>
                    <TableHead>التخصص</TableHead>
                    <TableHead>المحافظة</TableHead>
                    <TableHead>المكان</TableHead>
                    <TableHead>الاجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {doctors.map((doctor) => (
                    <TableRow key={doctor.id}>
                      <TableCell className="font-medium">{doctor.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{doctor.specialty}</Badge>
                      </TableCell>
                      <TableCell>{doctor.governorate}</TableCell>
                      <TableCell className="max-w-xs truncate">{doctor.location}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Dialog open={isEditOpen && editingDoctor?.id === doctor.id} onOpenChange={(open) => {
                            if (!open) {
                              setEditingDoctor(null);
                              setIsEditOpen(false);
                            }
                          }}>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setEditingDoctor(doctor);
                                setIsEditOpen(true);
                              }}
                            >
                              <Edit2 className="h-4 w-4" />
                            </Button>
                            {editingDoctor && editingDoctor.id === doctor.id && (
                              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                                <DialogHeader>
                                  <DialogTitle>تعديل بيانات الطبيب</DialogTitle>
                                  <DialogDescription>
                                    تحديث معلومات {doctor.name}
                                  </DialogDescription>
                                </DialogHeader>
                                <DoctorForm
                                  initialData={editingDoctor}
                                  onSuccess={() => {
                                    setEditingDoctor(null);
                                    setIsEditOpen(false);
                                    refetch();
                                  }}
                                />
                              </DialogContent>
                            )}
                          </Dialog>

                          <AlertDialog open={deletingDoctorId === doctor.id} onOpenChange={(open) => {
                            if (!open) setDeletingDoctorId(null);
                          }}>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => setDeletingDoctorId(doctor.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>حذف الطبيب</AlertDialogTitle>
                                <AlertDialogDescription>
                                  هل انت متاكد من حذف {doctor.name}؟ لا يمكن التراجع عن هذا الاجراء.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <div className="flex gap-2 justify-end">
                                <AlertDialogCancel onClick={() => setDeletingDoctorId(null)}>
                                  الغاء
                                </AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={handleDeleteConfirm}
                                  disabled={deleteMutation.isPending}
                                  className="bg-red-600 hover:bg-red-700"
                                >
                                  {deleteMutation.isPending ? "جاري الحذف..." : "حذف"}
                                </AlertDialogAction>
                              </div>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
