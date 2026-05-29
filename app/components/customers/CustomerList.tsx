"use client";

import { useState } from "react";
import type { Customer } from "@/types";
import CustomerForm from "./CustomerForm";

interface Props {
  customers: Customer[];
  selectedId: string | null;
  onSelect: (customer: Customer) => void;
  search: string;
  onSearch: (val: string) => void;
  isLoadingMore: boolean;
  isReachingEnd: boolean;
  onLoadMore: () => void;
  onAddCustomer: (name: string, phone: string, email: string, company: string, status: string) => Promise<void>;
  onEditCustomer: (id: string, name: string, phone: string, email: string, company: string, status: string) => Promise<void>;
}

const statusBadge: Record<Customer["status"], string> = {
  active: "bg-emerald-100 text-emerald-700",
  lead: "bg-blue-100 text-blue-700",
  inactive: "bg-gray-100 text-gray-500",
};

export default function CustomerList({
  customers, selectedId, onSelect, search, onSearch,
  isLoadingMore, isReachingEnd, onLoadMore, onAddCustomer, onEditCustomer
}: Props) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

  const handleScroll = (e: React.UIEvent<HTMLElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    if (scrollHeight - scrollTop <= clientHeight * 1.5 && !isLoadingMore && !isReachingEnd) {
      onLoadMore();
    }
  };

  return (
    <aside className="w-72 flex-shrink-0 border-r border-gray-200 bg-white flex flex-col">
      <div className="p-4 border-b border-gray-200 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-700">Customers</h2>
          <button
            onClick={() => setIsAdding(true)}
            className="p-1 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
            title="Add Customer"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>
        <input
          type="text"
          placeholder="Search by phone..."
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          className="w-full px-3 py-2 text-sm text-gray-900 placeholder-gray-500 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <nav className="flex-1 overflow-y-auto" onScroll={handleScroll}>
        {customers.length === 0 ? (
          <div className="p-6 text-center text-sm text-gray-500">
            No customers found.
          </div>
        ) : (
          <ul className="divide-y divide-gray-100 pb-4 pl-2">
            {customers.map((c) => (
              <li key={c.id} className="relative group">
                <button
                  onClick={() => onSelect(c)}
                  className={`w-full text-left px-4 py-3 hover:bg-blue-50 transition-colors border-l-[3px] ${selectedId === c.id ? "bg-blue-50 border-blue-500" : "border-transparent"}`}
                >
                  <p className="text-sm font-semibold text-gray-900 pr-6">{c.name}</p>
                  <p className="text-xs text-gray-500">{c.company}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-xs text-gray-500">{c.phone}</p>
                    <span
                      className={`capitalize text-[10px] font-medium px-1.5 py-0.5 rounded-full ${statusBadge[c.status]}`}
                    >
                      {c.status}
                    </span>
                  </div>
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditingCustomer(c);
                  }}
                  className="absolute top-3 right-3 p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-100 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                  title="Edit Customer"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                </button>
              </li>
            ))}
            {isLoadingMore && (
              <li className="p-4 text-center">
                <div className="inline-block w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
              </li>
            )}
            {!isLoadingMore && !isReachingEnd && (
              <li className="p-4 text-center">
                <button onClick={onLoadMore} className="text-xs text-blue-600 font-medium hover:underline">
                  Load More
                </button>
              </li>
            )}
          </ul>
        )}
      </nav>

      {isAdding && (
        <CustomerForm
          onSubmit={onAddCustomer}
          onClose={() => setIsAdding(false)}
        />
      )}
      {editingCustomer && (
        <CustomerForm
          initialData={editingCustomer}
          onSubmit={async (...args) => {
            await onEditCustomer(editingCustomer.id, ...args);
          }}
          onClose={() => setEditingCustomer(null)}
        />
      )}
    </aside>
  );
}
