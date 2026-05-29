import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Modal from "../ui/Modal";
import Dropdown from "../ui/Dropdown";
import FieldError from "../ui/FieldError";
import { CustomerSchema } from "@/lib/schemas";
import { ApiError } from "@/lib/api";
import type { Customer } from "@/types";

const statusOptions = [
  { value: "active", label: "Active", colorClass: "bg-emerald-500" },
  { value: "lead", label: "Lead", colorClass: "bg-blue-500" },
  { value: "inactive", label: "Inactive", colorClass: "bg-gray-500" },
];

interface Props {
  initialData?: Customer;
  onSubmit: (name: string, phone: string, email: string, company: string, status: string) => Promise<void>;
  onClose: () => void;
}

export default function CustomerForm({ initialData, onSubmit, onClose }: Props) {
  const [globalError, setGlobalError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting, isDirty, isValid }
  } = useForm({
    resolver: zodResolver(CustomerSchema),
    defaultValues: {
      name: initialData?.name || "",
      phone: initialData?.phone || "",
      email: initialData?.email || "",
      company: initialData?.company || "",
      status: initialData?.status || "active",
    },
    mode: "onChange",
  });

  const isEdit = !!initialData;
  const hasChanges = !isEdit || isDirty;

  const onFormSubmit = async (data: any) => {
    try {
      setGlobalError(null);
      await onSubmit(data.name, data.phone, data.email, data.company, data.status);
      onClose();
    } catch (err) {
      console.error(err);
      if (err instanceof ApiError) {
        if (Object.keys(err.fieldErrors).length > 0) {
          Object.entries(err.fieldErrors).forEach(([field, msg]) => {
            setError(field as any, { type: "server", message: msg as string });
          });
        } else {
          setGlobalError(err.message);
        }
      } else {
        setGlobalError("An unexpected error occurred");
      }
    }
  };

  return (
    <Modal title={initialData ? "Edit Customer" : "New Customer"} onClose={onClose}>
      {globalError && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
          {globalError}
        </div>
      )}
      <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-5">
        <div className="relative">
          <label className="block text-xs font-medium text-gray-700 mb-1">Name</label>
          <input
            {...register("name")}
            type="text"
            autoFocus
            className={`w-full px-3 py-2 text-sm text-gray-900 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
              errors.name ? "border-red-300 focus:ring-red-500 bg-red-50" : "border-gray-300 focus:ring-blue-500"
            }`}
            placeholder="Jane Doe"
          />
          <FieldError error={errors.name?.message as string} />
        </div>

        <div className="flex gap-3">
          <div className="flex-1 relative">
            <label className="block text-xs font-medium text-gray-700 mb-1">Phone</label>
            <input
              {...register("phone")}
              type="text"
              className={`w-full px-3 py-2 text-sm text-gray-900 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                errors.phone ? "border-red-300 focus:ring-red-500 focus:border-red-500 bg-red-50" : "border-gray-300 focus:ring-blue-500"
              }`}
              placeholder="555-0198"
            />
            <FieldError error={errors.phone?.message as string} />
          </div>
          <div className="flex-1 relative">
            <label className="block text-xs font-medium text-gray-700 mb-1">Email</label>
            <input
              {...register("email")}
              type="email"
              className={`w-full px-3 py-2 text-sm text-gray-900 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                errors.email ? "border-red-300 focus:ring-red-500 focus:border-red-500 bg-red-50" : "border-gray-300 focus:ring-blue-500"
              }`}
              placeholder="jane@example.com"
            />
            <FieldError error={errors.email?.message as string} />
          </div>
        </div>

        <div className="flex gap-3">
          <div className="flex-1 relative">
            <label className="block text-xs font-medium text-gray-700 mb-1">Company</label>
            <input
              {...register("company")}
              type="text"
              className={`w-full px-3 py-2 text-sm text-gray-900 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                errors.company ? "border-red-300 focus:ring-red-500 bg-red-50" : "border-gray-300 focus:ring-blue-500"
              }`}
              placeholder="Acme Corp"
            />
            <FieldError error={errors.company?.message as string} />
          </div>
          <div className="flex-1 relative">
            <label className="block text-xs font-medium text-gray-700 mb-1">Status</label>
            <Controller
              control={control}
              name="status"
              render={({ field }) => (
                <Dropdown
                  value={field.value}
                  onChange={field.onChange}
                  options={statusOptions}
                  wrapperClassName="w-full block"
                  className="w-full px-3 py-2 text-sm rounded-lg"
                />
              )}
            />
            <FieldError error={errors.status?.message as string} />
          </div>
        </div>

        <div className="pt-4 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 border border-gray-300 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting || !hasChanges || !isValid}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Saving..." : (initialData ? "Save Changes" : "Create Customer")}
          </button>
        </div>
      </form>
    </Modal>
  );
}
