"use client";

import { useState } from "react";
import type { Customer, Note } from "@/types";
import NewNoteForm from "./NewNoteForm";

interface Props {
  customer: Customer;
  notes: Note[];
  isLoading?: boolean;
  error?: string | null;
  onAddNote: (text: string) => Promise<void>;
  onEditNote: (id: string, text: string) => Promise<void>;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("en-US", {
    month: "short", day: "numeric", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

export default function NotesPane({ customer, notes, isLoading, error, onAddNote, onEditNote }: Props) {
  const [open, setOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);

  return (
    <section className="flex flex-col flex-1 overflow-hidden bg-gray-50">
      <div className="px-6 py-3 bg-white border-b border-gray-200 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-700">Notes</h3>
        <button
          onClick={() => setOpen(true)}
          className="text-xs px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          + Add Note
        </button>
      </div>

      {open && (
        <NewNoteForm
          onSubmit={onAddNote}
          onClose={() => setOpen(false)}
        />
      )}

      {editingNote && (
        <NewNoteForm
          initialData={editingNote}
          onSubmit={async (text) => {
            await onEditNote(editingNote.id, text);
          }}
          onClose={() => setEditingNote(null)}
        />
      )}

      <div className="flex-1 overflow-y-auto p-4 space-y-3 relative">
        {error && (
          <div className="p-4 mb-4 text-sm text-red-700 bg-red-50 rounded-lg border border-red-200">
            Failed to load notes: {error}
          </div>
        )}

        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : notes.length === 0 && !error ? (
          <div className="text-center py-10 text-gray-500">
            <p className="text-sm">No notes found.</p>
          </div>
        ) : (
          notes.map((note) => (
            <div key={note.id} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm group relative">
              <button
                onClick={() => setEditingNote(note)}
                className="absolute top-3 right-3 p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                title="Edit Note"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
              </button>
              <p className="text-sm text-gray-800 leading-relaxed pr-6 whitespace-pre-wrap">{note.text}</p>
              <div className="flex items-center justify-between mt-3 text-xs text-gray-500">
                <span className="font-medium text-gray-500">{note.author}</span>
                <span>{formatDate(note.createdAt)}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
