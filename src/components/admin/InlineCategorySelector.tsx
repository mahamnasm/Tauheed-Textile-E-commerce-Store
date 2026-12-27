"use client";

import React, { useState } from "react";
import { Plus, Edit3, Trash2, Check, X } from "lucide-react";
import toast from "react-hot-toast";

export interface CategoryOptionItem {
  id: string;
  name: string;
  slug?: string;
  subcategories?: { id: string; name: string; slug?: string }[];
}

interface InlineCategorySelectorProps {
  mode: "category" | "subcategory";
  label: string;
  value: string;
  onChange: (newValue: string) => void;
  options: { id: string; name: string }[];
  parentCategoryId?: string;
  emptyOptionLabel: string;
  onCategoriesUpdated: (updater: (prev: CategoryOptionItem[]) => CategoryOptionItem[]) => void;
}

export default function InlineCategorySelector({
  mode,
  label,
  value,
  onChange,
  options,
  parentCategoryId,
  emptyOptionLabel,
  onCategoriesUpdated,
}: InlineCategorySelectorProps) {
  const [actionMode, setActionMode] = useState<"idle" | "add" | "edit" | "delete">("idle");
  const [inputName, setInputName] = useState("");
  const [busy, setBusy] = useState(false);

  const selectedItem = options.find((o) => o.id === value);
  const canCreate = mode === "category" || Boolean(parentCategoryId);

  const openAdd = () => {
    if (!canCreate) {
      toast.error("Please select a Main Category first.");
      return;
    }
    setInputName("");
    setActionMode("add");
  };

  const openEdit = () => {
    if (!selectedItem) return;
    setInputName(selectedItem.name);
    setActionMode("edit");
  };

  const handleSave = async () => {
    const trimmed = inputName.trim();
    if (!trimmed) {
      toast.error(`Please enter a ${mode} name.`);
      return;
    }

    setBusy(true);
    try {
      if (actionMode === "add") {
        const res = await fetch("/api/categories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            mode === "subcategory"
              ? { type: "subcategory", name: trimmed, categoryId: parentCategoryId }
              : { type: "category", name: trimmed }
          ),
        });
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.error || `Failed to create ${mode}`);
        }

        if (mode === "subcategory" && json.subcategory) {
          const created = json.subcategory;
          onCategoriesUpdated((prev) =>
            prev.map((c) =>
              c.id === parentCategoryId
                ? { ...c, subcategories: [...(c.subcategories || []), created] }
                : c
            )
          );
          onChange(created.id);
          toast.success(`Subcategory "${created.name}" added!`);
        } else if (json.category) {
          const created = { ...json.category, subcategories: [] };
          onCategoriesUpdated((prev) => [...prev, created]);
          onChange(created.id);
          toast.success(`Category "${created.name}" added!`);
        }
      } else if (actionMode === "edit" && selectedItem) {
        const res = await fetch("/api/categories", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: mode,
            id: selectedItem.id,
            name: trimmed,
          }),
        });
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.error || `Failed to update ${mode}`);
        }

        if (mode === "subcategory") {
          onCategoriesUpdated((prev) =>
            prev.map((c) =>
              c.id === parentCategoryId
                ? {
                    ...c,
                    subcategories: (c.subcategories || []).map((s) =>
                      s.id === selectedItem.id ? { ...s, name: trimmed } : s
                    ),
                  }
                : c
            )
          );
          toast.success(`Subcategory renamed to "${trimmed}"`);
        } else {
          onCategoriesUpdated((prev) =>
            prev.map((c) => (c.id === selectedItem.id ? { ...c, name: trimmed } : c))
          );
          toast.success(`Category renamed to "${trimmed}"`);
        }
      }
      setActionMode("idle");
      setInputName("");
    } catch (err: any) {
      toast.error(err.message || `Could not save ${mode}`);
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedItem) return;
    setBusy(true);
    try {
      const res = await fetch(
        `/api/categories?id=${encodeURIComponent(selectedItem.id)}&type=${mode}`,
        { method: "DELETE" }
      );
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || `Failed to remove ${mode}`);
      }

      if (mode === "subcategory") {
        onCategoriesUpdated((prev) =>
          prev.map((c) =>
            c.id === parentCategoryId
              ? {
                  ...c,
                  subcategories: (c.subcategories || []).filter((s) => s.id !== selectedItem.id),
                }
              : c
          )
        );
        toast.success(`Subcategory "${selectedItem.name}" removed`);
      } else {
        onCategoriesUpdated((prev) => prev.filter((c) => c.id !== selectedItem.id));
        toast.success(`Category "${selectedItem.name}" removed`);
      }

      onChange("");
      setActionMode("idle");
    } catch (err: any) {
      toast.error(err.message || `Cannot remove ${mode}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-2 mb-1">
        <label className="block font-bold text-brand-900">{label}</label>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={openAdd}
            disabled={!canCreate || busy}
            title={`Add new ${mode}`}
            className="px-1.5 py-0.5 rounded bg-sand-200 hover:bg-sand-300 text-brand-900 text-[10px] font-bold flex items-center gap-0.5 disabled:opacity-40 cursor-pointer"
          >
            <Plus className="w-3 h-3" /> Add
          </button>
          {selectedItem && (
            <>
              <button
                type="button"
                onClick={openEdit}
                disabled={busy}
                title={`Rename selected ${mode}`}
                className="px-1.5 py-0.5 rounded bg-sand-200 hover:bg-sand-300 text-brand-900 text-[10px] font-bold flex items-center gap-0.5 cursor-pointer"
              >
                <Edit3 className="w-3 h-3" /> Edit
              </button>
              <button
                type="button"
                onClick={() => setActionMode("delete")}
                disabled={busy}
                title={`Remove selected ${mode}`}
                className="px-1.5 py-0.5 rounded bg-rose-100 hover:bg-rose-200 text-rose-700 text-[10px] font-bold flex items-center gap-0.5 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" /> Remove
              </button>
            </>
          )}
        </div>
      </div>

      <select
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setActionMode("idle");
        }}
        className="w-full p-3 border border-sand-300 rounded-xl bg-sand-50 font-medium text-brand-950"
      >
        <option value="">{emptyOptionLabel}</option>
        {options.map((item) => (
          <option key={item.id} value={item.id}>
            {item.name}
          </option>
        ))}
      </select>

      {(actionMode === "add" || actionMode === "edit") && (
        <div className="mt-2 flex items-center gap-1.5">
          <input
            type="text"
            value={inputName}
            onChange={(e) => setInputName(e.target.value)}
            placeholder={
              actionMode === "add"
                ? `New ${mode} name...`
                : `Rename ${selectedItem?.name || mode}...`
            }
            className="flex-1 px-2.5 py-1.5 text-xs border border-gold-400 rounded-lg bg-white text-brand-950"
          />
          <button
            type="button"
            onClick={handleSave}
            disabled={busy}
            className="px-2.5 py-1.5 rounded-lg bg-brand-900 hover:bg-black text-sand-50 text-[11px] font-bold flex items-center gap-1 disabled:opacity-50 cursor-pointer"
          >
            <Check className="w-3 h-3" /> {busy ? "..." : "Save"}
          </button>
          <button
            type="button"
            onClick={() => {
              setActionMode("idle");
              setInputName("");
            }}
            disabled={busy}
            className="p-1.5 rounded-lg bg-sand-200 hover:bg-sand-300 text-brand-800 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {actionMode === "delete" && selectedItem && (
        <div className="mt-2 p-2 rounded-lg bg-rose-50 border border-rose-200 flex items-center justify-between gap-2 text-[11px]">
          <span className="text-rose-800 font-semibold truncate">
            Delete &ldquo;{selectedItem.name}&rdquo;?
          </span>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleDelete}
              disabled={busy}
              className="px-2 py-1 rounded bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer disabled:opacity-50"
            >
              {busy ? "..." : "Yes, Remove"}
            </button>
            <button
              type="button"
              onClick={() => setActionMode("idle")}
              disabled={busy}
              className="px-2 py-1 rounded bg-white border border-sand-300 text-brand-800 font-semibold cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
