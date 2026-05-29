"use client";

import { useState } from "react";
import type { Customer, Ticket, TicketStatus } from "@/types";
import NewTicketForm from "./NewTicketForm";
import Dropdown from "../ui/Dropdown";

const dotColorMap: Record<string, string> = {
  blue: "bg-blue-500",
  yellow: "bg-yellow-500",
  orange: "bg-orange-500",
  green: "bg-green-500",
  gray: "bg-gray-500",
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric",
  });
}

interface Props {
  customer: Customer;
  tickets: Ticket[];
  statuses: TicketStatus[];
  isLoading?: boolean;
  error?: string | null;
  onAddTicket: (title: string, description: string, statusId: string, author: string) => Promise<void>;
  onEditTicket: (id: string, title: string, description: string, statusId: string, author: string) => Promise<void>;
  onUpdateStatus: (ticketId: string, statusId: string) => Promise<void>;
}

export default function TicketsPane({ customer, tickets, statuses, isLoading, error, onAddTicket, onEditTicket, onUpdateStatus }: Props) {
  const [open, setOpen] = useState(false);
  const [editingTicket, setEditingTicket] = useState<Ticket | null>(null);

  return (
    <section className="flex flex-col w-1/2 overflow-hidden bg-gray-50">
      <div className="px-6 py-3 bg-white border-b border-gray-200 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-700">Tickets</h3>
        <button
          onClick={() => setOpen(true)}
          className="text-xs px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          + New Ticket
        </button>
      </div>

      {open && (
        <NewTicketForm
          statuses={statuses}
          onSubmit={onAddTicket}
          onClose={() => setOpen(false)}
        />
      )}

      {editingTicket && (
        <NewTicketForm
          initialData={editingTicket}
          statuses={statuses}
          onSubmit={async (title, description, statusId, author) => {
            await onEditTicket(editingTicket.id, title, description, statusId, author);
          }}
          onClose={() => setEditingTicket(null)}
        />
      )}

      <div className="flex-1 overflow-y-auto p-4 space-y-3 relative">
        {error && (
          <div className="p-3 text-sm text-red-700 bg-red-50 rounded-lg border border-red-200">
            Failed to load tickets: {error}
          </div>
        )}

        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : tickets.length === 0 && !error ? (
          <div className="text-center py-10 text-gray-500 text-sm">
            No tickets found.
          </div>
        ) : tickets.map((ticket) => {
          return (
            <div key={ticket.id} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm group relative">
              <div className="flex items-start justify-between gap-2 mb-1">
                <p className="text-sm font-semibold text-gray-900 leading-snug">
                  {ticket.title}
                  <button
                    onClick={() => setEditingTicket(ticket)}
                    className="inline-flex align-middle ml-1.5 p-1 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded opacity-0 group-hover:opacity-100 transition-all"
                    title="Edit Ticket"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    </svg>
                  </button>
                </p>

                <Dropdown
                  value={ticket.statusId}
                  onChange={(val) => onUpdateStatus(ticket.id, val)}
                  options={statuses.map(s => ({
                    value: s.id,
                    label: s.name,
                    colorClass: dotColorMap[s.color] || dotColorMap.gray
                  }))}
                  className="w-40 flex-shrink-0 px-2.5 py-1 text-xs rounded-full border-gray-200"
                />
              </div>
              <p className="text-sm text-gray-500 leading-relaxed mb-3 whitespace-pre-wrap">{ticket.description}</p>
              <div className="flex items-center justify-between text-xs text-gray-500 relative">
                <span className="font-medium text-gray-500">{ticket.author}</span>
                <span>{formatDate(ticket.createdAt)}</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
