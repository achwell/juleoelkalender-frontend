import TextFunction from "@/types/TextFunction";
import { z } from "zod";

const beerCalendarSchema = (t: TextFunction, occupiedDays: number[]) =>
  z
    .object({
      day: z.coerce
        .number()
        .int()
        .min(1, {
          error: t("validation.minvalue", { field: t("pages.calendar.admin.addbeermodal.day"), number: 1 }),
        })
        .max(24, {
          error: t("validation.maxvalue", { field: t("pages.calendar.admin.addbeermodal.day"), number: 24 }),
        }),
    })
    .check((ctx) => {
      const { day } = ctx.value;
      if (occupiedDays.includes(day)) {
        ctx.issues.push({
          path: ["day"],
          code: "custom",
          message: t("pages.calendar.admin.addbeermodal.itsalreadyabeeronthisday"),
          input: ctx.value,
        });
      }
    });
export default beerCalendarSchema;
