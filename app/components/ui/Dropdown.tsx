"use client";

import { useState, useRef, useEffect } from "react";

export interface DropdownOption {
  value: string;
  label: string;
  colorClass?: string;
}

interface Props {
  value: string;
  onChange: (value: string) => void;
  options: DropdownOption[];
  className?: string;
  wrapperClassName?: string;
}

export default function Dropdown({ value, onChange, options, className = "", wrapperClassName = "" }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((o) => o.value === value) || options[0];

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className={`relative inline-block text-left ${wrapperClassName}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          setIsOpen(!isOpen);
        }}
        className={`inline-flex items-center justify-between bg-white border border-gray-300 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 ${className}`}
      >
        <div className="flex items-center gap-2 truncate">
          {selectedOption?.colorClass && (
            <span className={`w-2 h-2 rounded-full flex-shrink-0 ${selectedOption.colorClass}`} />
          )}
          <span className="truncate">{selectedOption?.label}</span>
        </div>
        <svg className="w-3.5 h-3.5 ml-1.5 text-gray-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute right-0 z-10 mt-1 min-w-full w-max origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
          <div className="py-1">
            {options.map((option) => (
              <button
                key={option.value}
                onClick={(e) => {
                  e.preventDefault();
                  onChange(option.value);
                  setIsOpen(false);
                }}
                className={`flex w-full items-center gap-2 text-left px-3 py-1.5 text-sm hover:bg-gray-100 transition-colors ${option.value === value ? "bg-gray-50 text-blue-600 font-medium" : "text-gray-700"
                  }`}
              >
                {option.colorClass && (
                  <span className={`w-2 h-2 rounded-full flex-shrink-0 ${option.colorClass}`} />
                )}
                <span className="truncate">{option.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
