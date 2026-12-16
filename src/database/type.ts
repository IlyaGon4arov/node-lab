import { customType } from "drizzle-orm/pg-core";

export const dateTime = customType<{ data: Temporal.Instant; driverData: string }>({
  dataType: () => "timestamp with time zone",
  toDriver: (v) => v.toString(),
  fromDriver: (v) => Temporal.Instant.from(v),
});
