ALTER TABLE "Availability" ADD CONSTRAINT "capacity_bounds" CHECK ("capacity" > 0 AND "reserved" >= 0 AND "reserved" <= "capacity");
ALTER TABLE "Experience" ADD CONSTRAINT "positive_price" CHECK ("priceMinor" > 0);
ALTER TABLE "Booking" ADD CONSTRAINT "valid_booking_amount" CHECK ("guests" BETWEEN 1 AND 12 AND "unitPriceMinor" > 0 AND "totalMinor" = "guests" * "unitPriceMinor");
ALTER TABLE "Payment" ADD CONSTRAINT "positive_payment" CHECK ("amountMinor" > 0);
