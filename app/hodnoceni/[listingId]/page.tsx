import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import AppNavbar from "@/components/AppNavbar";
import { createClient } from "@/utils/supabase/server";

export default async function ReviewPage({
  params,
  searchParams,
}: {
  params: Promise<{ listingId: string }>;
  searchParams?: Promise<{ chyba?: string }>;
}) {
  const { listingId } = await params;
  const sp = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/auth/login?next=/hodnoceni/${listingId}`);

  const { data: listing } = await supabase
    .from("listings")
    .select("id, title, user_id, buyer_id, buyer_confirmed_at, status")
    .eq("id", listingId)
    .maybeSingle();
  if (!listing || listing.status !== "sold" || !listing.buyer_id || !listing.buyer_confirmed_at) notFound();

  const asSeller = listing.user_id === user.id;
  const asBuyer = listing.buyer_id === user.id;
  if (!asSeller && !asBuyer) notFound();

  const targetId = asSeller ? listing.buyer_id : listing.user_id;
  const [{ data: target }, { data: existing }] = await Promise.all([
    supabase.from("users").select("full_name").eq("id", targetId).maybeSingle(),
    supabase.from("reviews").select("id").eq("listing_id", listingId).eq("author_id", user.id).maybeSingle(),
  ]);
  const targetName = target?.full_name || (asSeller ? "kupujícího" : "prodávajícího");

  return (
    <>
      <AppNavbar />
      <main className="min-h-screen bg-gray-50 pt-20">
        <div className="mx-auto max-w-xl px-4 py-8">
          <h1 className="text-2xl font-black text-gray-900">Ohodnoťte {asSeller ? "kupujícího" : "prodávajícího"}</h1>
          <p className="mt-1 text-sm text-gray-500">
            {targetName} · <Link href={`/listing/${listing.id}`} className="hover:underline">{listing.title}</Link>
          </p>

          {existing ? (
            <p className="mt-6 rounded-lg bg-white p-5 text-sm text-gray-700 shadow-sm">
              Tento obchod už jste ohodnotili. Hodnocení nejde změnit ani smazat.{" "}
              <Link href={`/uzivatel/${targetId}`} className="font-bold underline">Zobrazit profil</Link>
            </p>
          ) : (
            <form action="/api/reviews" method="post" className="mt-6 space-y-5 rounded-lg bg-white p-6 shadow-sm">
              <input type="hidden" name="listing_id" value={listing.id} />
              {sp?.chyba ? <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">Hodnocení se nepodařilo uložit. Zkuste to znovu.</p> : null}
              <fieldset>
                <legend className="mb-2 text-sm font-bold text-gray-900">Jak obchod proběhl?</legend>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    ["positive", "Pozitivně", "peer-checked:border-green-600 peer-checked:bg-green-50"],
                    ["neutral", "Neutrálně", "peer-checked:border-gray-600 peer-checked:bg-gray-100"],
                    ["negative", "Negativně", "peer-checked:border-red-600 peer-checked:bg-red-50"],
                  ].map(([value, label, cls]) => (
                    <label key={value} className="cursor-pointer">
                      <input type="radio" name="rating" value={value} required className="peer sr-only" />
                      <span className={`block rounded-lg border-2 border-gray-200 py-3 text-center text-sm font-bold text-gray-800 ${cls}`}>{label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <label className="block">
                <span className="mb-2 block text-sm font-bold text-gray-900">Komentář (nepovinný)</span>
                <textarea name="body" maxLength={1000} className="h-28 w-full resize-none rounded-lg border border-gray-200 p-3 text-sm" placeholder="Domluva, stav zboží, předání…" />
              </label>
              <p className="text-xs text-gray-500">Hodnocení je veřejné a nejde ho později změnit ani smazat. Hodnocený na něj může jednou odpovědět.</p>
              <button className="w-full rounded-lg bg-[#00BFA6] py-3.5 font-black text-white hover:bg-teal-600">Odeslat hodnocení</button>
            </form>
          )}
        </div>
      </main>
    </>
  );
}
