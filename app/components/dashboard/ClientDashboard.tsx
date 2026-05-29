"use client";

import { useState } from "react";
import useSWR from "swr";
import useSWRInfinite from "swr/infinite";
import { useDebounce } from "use-debounce";
import type { Customer, Note, Ticket, TicketStatus } from "@/types";
import CustomerList from "../customers/CustomerList";
import NotesPane from "../notes/NotesPane";
import TicketsPane from "../tickets/TicketsPane";
import EmptyState from "../ui/EmptyState";
import { fetchApi } from "@/lib/api";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

interface Props {
  initialCustomers: Customer[];
  initialStatuses: TicketStatus[];
}

const getKey = (pageIndex: number, previousPageData: Customer[], search: string) => {
  if (previousPageData && !previousPageData.length) return null; // reached the end
  return `/api/customers?limit=50&offset=${pageIndex * 50}${search ? `&phone=${encodeURIComponent(search)}` : ""}`;
};

export default function ClientDashboard({ initialCustomers, initialStatuses }: Props) {
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [searchPhone, setSearchPhone] = useState("");
  const [debouncedPhone] = useDebounce(searchPhone, 300);

  // SWR Infinite Hooks for Customers
  const { data: customerPages = [], size, setSize, mutate: mutateCustomers } = useSWRInfinite<Customer[]>(
    (pageIndex, previousPageData) => getKey(pageIndex, previousPageData, debouncedPhone),
    fetcher,
    { fallbackData: debouncedPhone ? undefined : [initialCustomers], revalidateOnFocus: false, revalidateFirstPage: false }
  );

  const customers = customerPages ? customerPages.flat() : [];
  const isLoadingMoreCustomers = customerPages && typeof customerPages[size - 1] === "undefined";
  const isEmptyCustomers = customerPages?.[0]?.length === 0;
  const isReachingEndCustomers = isEmptyCustomers || (customerPages && customerPages[customerPages.length - 1]?.length < 50);

  const { data: statuses = initialStatuses } = useSWR<TicketStatus[]>(
    "/api/statuses",
    fetcher,
    { fallbackData: initialStatuses, revalidateOnFocus: false, revalidateIfStale: false }
  );

  const { data: notes = [], isLoading: isLoadingNotes, error: notesError, mutate: mutateNotes } = useSWR<Note[]>(
    selectedCustomer ? `/api/notes?customerId=${selectedCustomer.id}` : null,
    fetcher,
    { revalidateOnFocus: false }
  );

  const { data: tickets = [], isLoading: isLoadingTickets, error: ticketsError, mutate: mutateTickets } = useSWR<Ticket[]>(
    selectedCustomer ? `/api/tickets?customerId=${selectedCustomer.id}` : null,
    fetcher,
    { revalidateOnFocus: false }
  );

  // Handlers
  const handleAddCustomer = async (name: string, phone: string, email: string, company: string, status: string) => {
    const newCustomer = await fetchApi<Customer>("/api/customers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone, email, company, status }),
    });
    mutateCustomers(); // Revalidate list
    setSelectedCustomer(newCustomer);
  };

  const handleEditCustomer = async (id: string, name: string, phone: string, email: string, company: string, status: string) => {
    const updatedCustomer = await fetchApi<Customer>(`/api/customers/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone, email, company, status }),
    });
    mutateCustomers(); // Revalidate list
    if (selectedCustomer?.id === id) {
      setSelectedCustomer(updatedCustomer);
    }
  };

  const handleAddNote = async (text: string) => {
    if (!selectedCustomer) return;
    const newNote = await fetchApi<Note>("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customerId: selectedCustomer.id, text, author: "Staff" }),
    });
    mutateNotes((prev) => [newNote, ...(prev || [])], false);
  };

  const handleEditNote = async (id: string, text: string) => {
    const updatedNote = await fetchApi<Note>(`/api/notes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, author: "Staff" }),
    });
    mutateNotes((prev) => (prev || []).map(n => n.id === id ? updatedNote : n), false);
  };

  const handleAddTicket = async (title: string, description: string, statusId: string, author: string) => {
    if (!selectedCustomer) return;
    const newTicket = await fetchApi<Ticket>("/api/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customerId: selectedCustomer.id, title, description, statusId, author }),
    });
    mutateTickets((prev) => [newTicket, ...(prev || [])], false);
  };

  const handleEditTicket = async (id: string, title: string, description: string, statusId: string, author: string) => {
    const updatedTicket = await fetchApi<Ticket>(`/api/tickets/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description, statusId, author }),
    });
    mutateTickets((prev) => (prev || []).map(t => t.id === id ? updatedTicket : t), false);
  };

  const handleUpdateTicketStatus = async (ticketId: string, statusId: string) => {
    try {
      await fetchApi(`/api/tickets/${ticketId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ statusId }),
      });
      mutateTickets((prev) => (prev || []).map(t => t.id === ticketId ? { ...t, statusId } : t), false);
    } catch (err) {
      alert("Failed to update ticket status. Please try again.");
    }
  };

  return (
    <div className="flex flex-1 overflow-hidden">
      <CustomerList
        customers={customers}
        selectedId={selectedCustomer?.id ?? null}
        onSelect={setSelectedCustomer}
        search={searchPhone}
        onSearch={setSearchPhone}
        isLoadingMore={isLoadingMoreCustomers}
        isReachingEnd={isReachingEndCustomers}
        onLoadMore={() => setSize(size + 1)}
        onAddCustomer={handleAddCustomer}
        onEditCustomer={handleEditCustomer}
      />

      {selectedCustomer ? (
        <div className="flex flex-1 overflow-hidden divide-x divide-gray-200">
          <TicketsPane 
            customer={selectedCustomer} 
            tickets={tickets} 
            statuses={statuses}
            isLoading={isLoadingTickets}
            error={ticketsError ? ticketsError.message : null}
            onAddTicket={handleAddTicket} 
            onEditTicket={handleEditTicket}
            onUpdateStatus={handleUpdateTicketStatus} 
          />
          <NotesPane
            customer={selectedCustomer}
            notes={notes}
            isLoading={isLoadingNotes}
            error={notesError ? notesError.message : null}
            onAddNote={handleAddNote}
            onEditNote={handleEditNote}
          />
        </div>
      ) : (
        <EmptyState />
      )}
    </div>
  );
}
