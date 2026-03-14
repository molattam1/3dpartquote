import { prisma } from "@/lib/prisma";

export interface AppSettings {
  student_discount_percent: number;
  first_time_discount_percent: number;
  free_delivery_threshold: number;
  starting_price_egp: number;
  cod_fee: number;
}

const DEFAULTS: AppSettings = {
  student_discount_percent: 10,
  first_time_discount_percent: 10,
  free_delivery_threshold: 800,
  starting_price_egp: 80,
  cod_fee: 7.5,
};

export async function getAppSettings(): Promise<AppSettings> {
  try {
    const rows = await prisma.appSetting.findMany();
    const map: Record<string, string> = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    return {
      student_discount_percent: map.student_discount_percent ? Number(map.student_discount_percent) : DEFAULTS.student_discount_percent,
      first_time_discount_percent: map.first_time_discount_percent ? Number(map.first_time_discount_percent) : DEFAULTS.first_time_discount_percent,
      free_delivery_threshold: map.free_delivery_threshold ? Number(map.free_delivery_threshold) : DEFAULTS.free_delivery_threshold,
      starting_price_egp: map.starting_price_egp ? Number(map.starting_price_egp) : DEFAULTS.starting_price_egp,
      cod_fee: map.cod_fee ? Number(map.cod_fee) : DEFAULTS.cod_fee,
    };
  } catch {
    return DEFAULTS;
  }
}

export { DEFAULTS as SETTING_DEFAULTS };
