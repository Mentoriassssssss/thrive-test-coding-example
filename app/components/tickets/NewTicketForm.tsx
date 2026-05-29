"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Ticket, TicketStatus } from "@/types";
import Modal from "../ui/Modal";
import Dropdown from "../ui/Dropdown";
import FieldError from "../ui/FieldError";
import { ApiError } from "@/lib/api";
import { TicketUpdateSchema } from "@/lib/schemas";

const dotColorMap: Record<string, string> = {
  blue: "bg-blue-500",
  yellow: "bg-yellow-500",
  orange: "bg-orange-500",
  green: "bg-green-500",
  gray: "bg-gray-500",
};

interface Props {
  initialData?: Ticket;
  statuses: TicketStatus[];
  onSubmit: (title: string, description: string, statusId: string, author: string) => Promise<void>;
  onClose: () => void;
}

export default function NewTicketForm({ initialData, statuses, onSubmit, onClose }: Props) {
  const [globalError, setGlobalError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting, isDirty, isValid }
  } = useForm({
    resolver: zodResolver(TicketUpdateSchema),
    defaultValues: {
      title: initialData?.title || "",
      description: initialData?.description || "",
      statusId: initialData?.statusId || (statuses.length > 0 ? statuses[0].id : ""),
      author: initialData?.author || "",
    },
    mode: "onChange",
  });

  const hasChanges = !initialData || isDirty;

  const onFormSubmit = async (data: any) => {
    try {
      setGlobalError(null);
      await onSubmit(data.title, data.description, data.statusId, data.author);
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
        setGlobalError("Failed to save ticket.");
      }
    }
  };

  return (
    <Modal title={initialData ? "Edit Ticket" : "New Ticket"} onClose={onClose}>
      <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
        {globalError && (
          <div className="p-3 text-sm text-red-700 bg-red-50 rounded-lg border border-red-200">
            {globalError}
          </div>
        )}
        <div className="relative">
          <label className="block text-xs font-medium text-gray-700 mb-1">Title</label>
          <input
            {...register("title")}
            placeholder="Short summary of the issue"
            className={`w-full px-3 py-2 text-sm text-gray-900 placeholder-gray-500 border rounded-lg focus:outline-none focus:ring-2 ${
              errors.title ? "border-red-300 focus:ring-red-500 bg-red-50" : "border-gray-300 focus:ring-blue-500"
            }`}
          />
          <FieldError error={errors.title?.message as string} />
        </div>
        <div className="relative">
          <label className="block text-xs font-medium text-gray-700 mb-1">Description</label>
          <textarea
            {...register("description")}
            placeholder="Describe the ticket in detail"
            rows={3}
            className={`w-full px-3 py-2 text-sm text-gray-900 placeholder-gray-500 border rounded-lg resize-none focus:outline-none focus:ring-2 ${
              errors.description ? "border-red-300 focus:ring-red-500 bg-red-50" : "border-gray-300 focus:ring-blue-500"
            }`}
          />
          <FieldError error={errors.description?.message as string} />
        </div>
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <label className="block text-xs font-medium text-gray-700 mb-1">Status</label>
            <Controller
              control={control}
              name="statusId"
              render={({ field }) => (
                <Dropdown
                  value={field.value}
                  onChange={field.onChange}
                  options={statuses.map(s => ({
                    value: s.id,
                    label: s.name,
                    colorClass: dotColorMap[s.color] || dotColorMap.gray
                  }))}
                  wrapperClassName="w-full block"
                  className={`w-full px-3 py-2 text-sm rounded-lg border ${
                    errors.statusId ? "border-red-300 focus:ring-red-500 bg-red-50" : "border-gray-300 focus:ring-blue-500"
                  }`}
                />
              )}
            />
            <FieldError error={errors.statusId?.message as string} />
          </div>
          <div className="flex-1 relative">
            <label className="block text-xs font-medium text-gray-700 mb-1">Author</label>
            <input
              {...register("author")}
              type="text"
              placeholder="Your name"
              className={`w-full px-3 py-2 text-sm text-gray-900 placeholder-gray-500 border rounded-lg focus:outline-none focus:ring-2 ${
                errors.author ? "border-red-300 focus:ring-red-500 bg-red-50" : "border-gray-300 focus:ring-blue-500"
              }`}
            />
            <FieldError error={errors.author?.message as string} />
          </div>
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
            {isSubmitting ? "Saving..." : (initialData ? "Save Changes" : "Create Ticket")}
          </button>
        </div>
      </form>
    </Modal>
  );
}
