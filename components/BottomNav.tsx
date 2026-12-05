import Link from "next/link";
import UnreadBadge from "@/components/UnreadBadge";

const icons: Record<string, React.ReactNode> = {
  home: <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  map: <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" />,
  chat: <path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-5 4V6a1 1 0 0 1 1-1z" />,
  user: <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-8 9a8 8 0 0 1 16 0" />,
};

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-gray-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden">
      <div className="grid h-16 grid-cols-4">
        {[
          { href: "/", label: "Domů", icon: "home" },
          { href: "/mapa", label: "Mapa", icon: "map" },
          { href: "/chat", label: "Zprávy", icon: "chat" },
          { href: "/profile", label: "Profil", icon: "user" },
        ].map((item) => (
          <Link key={item.href} href={item.href} className="flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-gray-600">
            <span className="relative">
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="#00BFA6" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {icons[item.icon]}
              </svg>
              {item.href === "/chat" ? <UnreadBadge className="absolute -right-3 -top-1" /> : null}
            </span>
            {item.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
