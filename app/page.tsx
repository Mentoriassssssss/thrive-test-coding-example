import { getCustomers, getStatuses } from "@/lib/db";
import ClientDashboard from "./components/dashboard/ClientDashboard";

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  // Fetch initial data directly on the server
  const [initialCustomers, initialStatuses] = await Promise.all([
    getCustomers(),
    getStatuses(),
  ]);

  return (
    <div className="h-screen flex flex-col">
      <header className="flex-shrink-0 h-14 bg-white border-b border-slate-200 flex items-center px-6 shadow-sm gap-3">
        <img src="/logo.png" alt="Logo" className="w-6 h-6" />
        <h1 className="text-slate-900 font-bold text-lg tracking-tight">Customer Notes</h1>
        <span className="text-blue-700 text-xs font-medium bg-blue-100 border border-blue-200 px-2 py-0.5 rounded-full">
          CRM
        </span>
      </header>

      <ClientDashboard
        initialCustomers={initialCustomers}
        initialStatuses={initialStatuses}
      />
    </div>
  );
}
