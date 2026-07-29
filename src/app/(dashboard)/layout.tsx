import { auth } from "@/lib/auth/config";
import { signOut } from "@/lib/auth/config";
import { Sidebar, MobileNav } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";

async function logoutAction() {
  "use server";
  await signOut({ redirectTo: "/login" });
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      <div className="md:pl-64">
        <header className="sticky top-0 z-30 bg-white border-b border-gray-200 px-4 md:px-8 py-4 flex justify-between items-center">
          <div className="md:hidden text-lg font-bold">
            Rechnungs<span className="text-primary-600">KI</span>
          </div>
          <div className="flex items-center gap-4 ml-auto">
            <span className="text-sm text-gray-600 hidden sm:block">
              {session?.user?.name ?? session?.user?.email}
            </span>
            <form action={logoutAction}>
              <Button type="submit" variant="ghost" size="sm">
                Abmelden
              </Button>
            </form>
          </div>
        </header>
        <main className="p-4 md:p-8 pb-24 md:pb-8">{children}</main>
      </div>
      <MobileNav />
    </div>
  );
}
