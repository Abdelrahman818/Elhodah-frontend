import TrackOrder from "@/components/orders/TrackOrder";

export default async function TrackOrderPage({ searchParams }) {
  const params = await searchParams;
  const initialOrderId = typeof params?.orderId === "string" ? params.orderId : "";

  return <TrackOrder initialOrderId={initialOrderId} />;
}
