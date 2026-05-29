"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import FieldError from "../ui/FieldError";
import { ApiError } from "@/lib/api";
import Modal from "../ui/Modal";
import type { Note } from "@/types";
import { NoteSchema } from "@/lib/schemas";

const NoteFormSchema = NoteSchema.omit({ customerId: true, author: true });

interface Props {
  initialData?: Note;
  onSubmit: (text: string) => Promise<void>;
  onClose: () => void;
}

export default function NewNoteForm({ initialData, onSubmit, onClose }: Props) {
  const [globalError, setGlobalError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, isValid, isDirty }
  } = useForm({
    resolver: zodResolver(NoteFormSchema),
    defaultValues: {
      text: initialData?.text || "",
    },
    mode: "onChange",
  });

  const onFormSubmit = async (data: any) => {
    try {
      setGlobalError(null);
      await onSubmit(data.text);
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        if (Object.keys(err.fieldErrors || {}).length > 0) {
          Object.entries(err.fieldErrors).forEach(([field, msg]) => {
            setError(field as any, { type: "server", message: msg as string });
          });
        } else {
          setGlobalError(err.message);
        }
      } else {
        setGlobalError("Failed to save note.");
      }
    }
  };

  const hasChanges = !initialData || isDirty;

  return (
    <Modal title={initialData ? "Edit Note" : "New Note"} onClose={onClose}>
      <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
        {globalError && (
          <div className="p-3 text-sm text-red-700 bg-red-50 rounded-lg border border-red-200">
            {globalError}
          </div>
        )}
        <div className="relative">
          <label className="block text-xs font-medium text-gray-700 mb-1">Note</label>
          <textarea
            {...register("text")}
            placeholder="Write your note here..."
            rows={4}
            className={`w-full px-3 py-2 text-sm text-gray-900 placeholder-gray-500 border rounded-lg resize-none focus:outline-none focus:ring-2 ${
              errors.text ? "border-red-300 focus:ring-red-500 bg-red-50" : "border-gray-300 focus:ring-blue-500"
            }`}
          />
          <FieldError error={errors.text?.message as string} />
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting || !hasChanges || !isValid}
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {isSubmitting ? "Saving..." : (initialData ? "Save Changes" : "Add Note")}
          </button>
        </div>
      </form>
    </Modal>
  );
}
