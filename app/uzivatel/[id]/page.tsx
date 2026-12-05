import Link from "next/link";
import { notFound } from "next/navigation";
import AppNavbar from "@/components/AppNavbar";
import BottomNav from "@/components/BottomNav";
import ListingCard from "@/components/ListingCard";
import RatingSummary, { type Ratings } from "@/components/RatingSummary";
import ReportButton from "@/components/ReportButton";
import { createClient } from "@/utils/supabase/server";

type Review = {
  id: string;
  author_id: string;
  author_role: "buyer" | "seller";
  rating: "positive" | "neutral" | "negative";
  body: string | null;
  reply: string | null;
  created_at: string;
  author: { full_name: string | null } | null;
  listing: { id: string; title: string } | null;
};

type Listing = {
  id: string;
  title: string;
  description: string | null;
  price: number;
  category: string;
  location_city: string | null;
  images: string[] | null;
  is_boosted: boolean;
  created_at: string;
  status: string;
};

const ratingLabel = {
  positive: { text: "Pozitivní", cls: "bg-green-100 text-green-800" },
  neutral: { text: "Neutrální", cls: "bg-gray-100 text-gray-700" },
  negative: { text: "Negativní", cls: "bg-red-100 text-red-800" },
};

export default async function UserPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ role?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const role = sp?.role === "buyer" ? "buyer" : sp?.role === "seller" ? "seller" : "all";
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("users")
    .select("id, full_name, avatar_url, is_verified, created_at")
    .eq("id", id)
    .maybeSingle();
  if (!profile) notFound();

  const [{ data: ratingsData }, { data: reviewsData }, { data: listingsData }] = await Promise.all([
    supabase.from("user_ratings").select("positive, neutral, negative, total").eq("user_id", id).maybeSingle(),
    (() => {
      let q = supabase
        .from("reviews")
        .select("id, author_id, author_role, rating, body, reply, created_at, author:users!reviews_author_id_fkey(full_name), listing:listings(id,title)")
        .eq("target_id", id)
        .order("created_at", { ascending: false })
        .limit(50);
      // role v URL = v jaké roli byl HODNOCENÝ: prodávající (hodnotil ho kupující) nebo kupující
      if (role === "seller") q = q.eq("author_role", "buyer");
      if (role === "buyer") q = q.eq("author_role", "seller");
      return q;
    })(),
    supabase
      .from("listings")
      .select("id,title,description,price,category,location_city,images,is_boosted,created_at,status")
      .eq("user_id", id)
      .in("status", ["active", "sold"])
      .order("created_at", { ascending: false })
      .limit(48),
  ]);

  const ratings = ratingsData as Ratings | null;
  const reviews = (reviewsData ?? []) as unknown as Review[];
  const listings = (listingsData ?? []) as Listing[];
  const active = listings.filter((l) => l.status === "active");
  const sold = listings.filter((l) => l.status === "sold");
  const name = profile.full_name || "Uživatel Férku";
  const isMe = user?.id === id;
  const since = new Date(profile.created_at).toLocaleDateString("cs-CZ", { month: "long", year: "numeric" });

  const tab = (value: string, label: string) => (
    <Link
      href={value === "all" ? `/uzivatel/${id}` : `/uzivatel/${id}?role=${value}`}
      className={`rounded-full border px-3 py-1.5 text-xs font-bold ${role === value ? "border-black bg-black text-white" : "border-gray-200 text-gray-700"}`}
    >
      {label}
    </Link>
  );

  return (
    <>
      <AppNavbar />
      <main className="min-h-screen bg-gray-50 pb-24 pt-20 md:pb-8">
        <div className="mx-auto max-w-5xl px-4 py-8 space-y-6">
          <section className="rounded-lg border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-black text-gray-900">{name}</h1>
                <p className="text-sm text-gray-500">
                  Na Férku od {since}
                  {profile.is_verified ? <span className="ml-2 font-bold text-green-700">Ověřený uživatel</span> : null}
                </p>
              </div>
              {!isMe ? <ReportButton back={`/uzivatel/${id}`} userId={id} label="Nahlásit uživatele" compact /> : null}
            </div>
            <div className="mt-5">
              <RatingSummary ratings={ratings} size="lg" />
            </div>
          </section>

          <section className="rounded-lg border border-gray-100 bg-white p-6 shadow-sm">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-black">Hodnocení</h2>
              <div className="flex gap-2">
                {tab("all", "Vše")}
                {tab("seller", "Jako prodávající")}
                {tab("buyer", "Jako kupující")}
              </div>
            </div>
            {reviews.length === 0 ? (
              <p className="text-sm text-gray-500">Zatím žádná hodnocení.</p>
            ) : (
              <ul className="divide-y divide-gray-100">
                {reviews.map((r) => (
                  <li key={r.id} className="py-4">
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <span className={`rounded-md px-2 py-0.5 text-xs font-bold ${ratingLabel[r.rating].cls}`}>{ratingLabel[r.rating].text}</span>
                      <span className="font-bold text-gray-900">{r.author?.full_name || "Uživatel"}</span>
                      <span className="text-gray-500">{r.author_role === "buyer" ? "jako kupující" : "jako prodávající"}</span>
                      <span className="text-gray-400">{new Date(r.created_at).toLocaleDateString("cs-CZ")}</span>
                    </div>
                    {r.listing ? (
                      <Link href={`/listing/${r.listing.id}`} className="mt-1 block text-xs text-gray-500 hover:underline">{r.listing.title}</Link>
                    ) : null}
                    {r.body ? <p className="mt-2 whitespace-pre-line text-sm text-gray-800">{r.body}</p> : null}
                    {r.reply ? (
                      <p className="mt-2 border-l-2 border-gray-200 pl-3 text-sm text-gray-600"><span className="font-bold">Odpověď:</span> {r.reply}</p>
                    ) : isMe ? (
                      <form action="/api/reviews" method="post" className="mt-2 flex gap-2">
                        <input type="hidden" name="action" value="reply" />
                        <input type="hidden" name="review_id" value={r.id} />
                        <input name="reply" maxLength={1000} placeholder="Odpovědět na hodnocení (jen jednou)" className="flex-1 rounded-md border border-gray-200 px-3 py-2 text-sm" />
                        <button className="rounded-md bg-black px-3 py-2 text-sm font-bold text-white">Odeslat</button>
                      </form>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <h2 className="mb-4 text-xl font-black">Aktivní inzeráty ({active.length})</h2>
            {active.length === 0 ? (
              <p className="text-sm text-gray-500">Žádné aktivní inzeráty.</p>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {active.map((l) => <ListingCard key={l.id} id={l.id} title={l.title} price={l.price} location={l.location_city ?? ""} image={l.images?.[0]} isBoosted={l.is_boosted} />)}
              </div>
            )}
          </section>

          {sold.length > 0 ? (
            <section>
              <h2 className="mb-4 text-xl font-black">Archiv prodaných ({sold.length})</h2>
              <div className="grid grid-cols-2 gap-4 opacity-80 sm:grid-cols-3 lg:grid-cols-4">
                {sold.map((l) => <ListingCard key={l.id} id={l.id} title={`Prodáno · ${l.title}`} price={l.price} location={l.location_city ?? ""} image={l.images?.[0]} />)}
              </div>
            </section>
          ) : null}
        </div>
      </main>
      <BottomNav />
    </>
  );
}
