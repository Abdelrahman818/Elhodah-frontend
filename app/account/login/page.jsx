import { redirect as nextRedirect } from "next/navigation";

export default async function AccountLoginRedirect({ searchParams }) {
  const params = await searchParams;
  const redirect = typeof params?.redirect === "string"
    ? `?redirect=${encodeURIComponent(params.redirect)}`
    : "";
  nextRedirect(`/auth/login${redirect}`);
}
