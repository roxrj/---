/**
 * Iraqi Governorates (المحافظات العراقية)
 * All 18 provinces
 */
export const IRAQI_GOVERNORATES = [
  "بغداد",
  "البصرة",
  "نينوى",
  "كركوك",
  "أربيل",
  "السليمانية",
  "دهوك",
  "الأنبار",
  "صلاح الدين",
  "ديالى",
  "واسط",
  "بابل",
  "كربلاء",
  "النجف",
  "المثنى",
  "ذي قار",
  "ميسان",
  "القادسية",
] as const;

/**
 * Medical Specialties (التخصصات الطبية)
 */
export const MEDICAL_SPECIALTIES = [
  "طب عام",
  "طب الأطفال",
  "طب النساء والتوليد",
  "جراحة عامة",
  "القلب والأوعية الدموية",
  "الأمراض الجلدية",
  "طب الأسنان",
  "العيون",
  "الأنف والأذن والحنجرة",
  "الأمراض العصبية",
  "الطب النفسي",
  "الأمراض الباطنية",
  "الجراحة العظمية",
  "المسالك البولية",
  "الأشعات",
  "التخدير",
  "الطب الرياضي",
  "الطب الشرعي",
] as const;

/**
 * Working Days (أيام الدوام)
 */
export const WORKING_DAYS = [
  "السبت",
  "الأحد",
  "الاثنين",
  "الثلاثاء",
  "الأربعاء",
  "الخميس",
  "الجمعة",
] as const;

export type IraqiGovernorate = (typeof IRAQI_GOVERNORATES)[number];
export type MedicalSpecialty = (typeof MEDICAL_SPECIALTIES)[number];
export type WorkingDay = (typeof WORKING_DAYS)[number];
