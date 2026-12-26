"use client";

import { useRef, useState } from "react";
import {
  DndContext,
  closestCenter,
  MouseSensor,
  TouchSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  ChevronUp,
  ChevronDown,
  GripVertical,
} from "lucide-react";
import { swalSuccess, swalError, swalConfirmDelete } from "@/lib/swal";

const CATEGORY_GROUPS = ["Makanan", "Cemilan", "Minuman"] as const;

interface CategoryRow {
  id: number;
  name: string;
  slug: string;
  group: string;
  sortOrder: number;
  menuCount: number;
}

interface AdminCategoriesClientProps {
  initialCategories: CategoryRow[];
}

interface SortableCategoryItemProps {
  cat: CategoryRow;
  idx: number;
  total: number;
  isEditing: boolean;
  editName: string;
  editGroup: string;
  onEditNameChange: (val: string) => void;
  onEditGroupChange: (val: string) => void;
  onStartEdit: (cat: CategoryRow) => void;
  onSaveEdit: (id: number) => void;
  onCancelEdit: () => void;
  onMove: (index: number, direction: -1 | 1) => void;
  onDelete: (cat: CategoryRow) => void;
}

function SortableCategoryItem({
  cat,
  idx,
  total,
  isEditing,
  editName,
  editGroup,
  onEditNameChange,
  onEditGroupChange,
  onStartEdit,
  onSaveEdit,
  onCancelEdit,
  onMove,
  onDelete,
}: SortableCategoryItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: cat.id, disabled: isEditing });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const stopDrag = (e: React.SyntheticEvent) => {
    e.stopPropagation();
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...(!isEditing ? attributes : {})}
      {...(!isEditing ? listeners : {})}
      className={`select-none flex flex-col gap-3 rounded-2xl border p-4 transition-shadow sm:flex-row sm:items-center sm:justify-between ${
        isDragging
          ? "relative z-50 border-[#B87D4B] bg-[#FBF9F4] shadow-xl ring-2 ring-[#B87D4B]/30 cursor-grabbing"
          : isEditing
          ? "border-[#B87D4B] bg-white shadow-sm"
          : "border-[#E6DFD1] bg-white shadow-sm hover:border-[#B87D4B]/60 cursor-grab active:cursor-grabbing"
      }`}
    >
      {isEditing ? (
        <div
          className="flex flex-1 flex-wrap items-center gap-2"
          onPointerDown={stopDrag}
          onMouseDown={stopDrag}
          onTouchStart={stopDrag}
        >
          <input
            type="text"
            value={editName}
            onChange={(e) => onEditNameChange(e.target.value)}
            placeholder="Nama kategori"
            className="flex-1 rounded-xl border border-[#B87D4B] bg-[#FBF9F4] px-3 py-2 text-sm text-[#2E331D] outline-none"
          />
          <select
            value={editGroup}
            onChange={(e) => onEditGroupChange(e.target.value)}
            className="rounded-xl border border-[#B87D4B] bg-[#FBF9F4] px-3 py-2 text-sm text-[#2E331D] outline-none"
          >
            {CATEGORY_GROUPS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => onSaveEdit(cat.id)}
            className="inline-flex items-center gap-1 rounded-xl bg-[#2E331D] px-3.5 py-2 text-xs font-semibold text-[#F7F3EA]"
          >
            <Check className="h-3.5 w-3.5" /> Simpan
          </button>
          <button
            type="button"
            onClick={onCancelEdit}
            className="inline-flex items-center gap-1 rounded-xl border border-[#E6DFD1] px-3 py-2 text-xs font-semibold text-[#5E6153]"
          >
            <X className="h-3.5 w-3.5" /> Batal
          </button>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-3">
            {/* Drag Handle Icon */}
            <div
              className="flex h-10 w-7 shrink-0 items-center justify-center rounded-lg text-[#5E6153]/70 transition hover:bg-[#F7F3EA] hover:text-[#2E331D]"
              title="Tahan & geser untuk memindahkan urutan"
            >
              <GripVertical className="h-5 w-5" />
            </div>

            {/* Quick Up / Down Buttons */}
            <div
              className="flex flex-col gap-0.5"
              onPointerDown={stopDrag}
              onMouseDown={stopDrag}
              onTouchStart={stopDrag}
            >
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => onMove(idx, -1)}
                title="Geser ke atas"
                aria-label={`Geser ${cat.name} ke atas`}
                className="flex h-6 w-7 items-center justify-center rounded-md border border-[#E6DFD1] bg-[#FBF9F4] text-[#2E331D] transition hover:border-[#2E331D] hover:bg-[#2E331D] hover:text-[#F7F3EA] disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={idx === total - 1}
                onClick={() => onMove(idx, 1)}
                title="Geser ke bawah"
                aria-label={`Geser ${cat.name} ke bawah`}
                className="flex h-6 w-7 items-center justify-center rounded-md border border-[#E6DFD1] bg-[#FBF9F4] text-[#2E331D] transition hover:border-[#2E331D] hover:bg-[#2E331D] hover:text-[#F7F3EA] disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F7F3EA] text-xs font-bold text-[#A66D3B]">
                  {idx + 1}
                </span>
                <h3 className="font-serif text-lg font-bold text-[#2E331D]">{cat.name}</h3>
                <span className="rounded-full bg-[#2E331D]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#2E331D]">
                  {cat.group}
                </span>
                <code className="rounded bg-[#F7F3EA] px-2 py-0.5 text-[11px] text-[#5E6153]">
                  {cat.slug}
                </code>
              </div>
              <p className="mt-1 text-xs text-[#5E6153]">{cat.menuCount} item menu</p>
            </div>
          </div>

          <div
            className="flex items-center gap-2"
            onPointerDown={stopDrag}
            onMouseDown={stopDrag}
            onTouchStart={stopDrag}
          >
            <button
              type="button"
              onClick={() => onStartEdit(cat)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#2E331D]/40 bg-white px-3.5 py-2 text-xs font-semibold text-[#2E331D] transition hover:bg-[#2E331D] hover:text-[#F7F3EA]"
            >
              <Pencil className="h-3.5 w-3.5" /> Edit
            </button>
            <button
              type="button"
              onClick={() => onDelete(cat)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FEE2E2] px-3.5 py-2 text-xs font-semibold text-[#991B1B] transition hover:bg-red-200"
            >
              <Trash2 className="h-3.5 w-3.5" /> Hapus
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default function AdminCategoriesClient({
  initialCategories,
}: AdminCategoriesClientProps) {
  const [categories, setCategories] = useState<CategoryRow[]>(
    initialCategories.map((c, idx) => ({ ...c, sortOrder: idx + 1 }))
  );
  const [newName, setNewName] = useState("");
  const [newGroup, setNewGroup] = useState<string>("Makanan");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editGroup, setEditGroup] = useState<string>("Makanan");
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveSeqRef = useRef(0);
  const lastSavedRef = useRef<CategoryRow[]>(
    initialCategories.map((c, idx) => ({ ...c, sortOrder: idx + 1 }))
  );

  // Desktop: klik kiri tahan & geser (distance 6px)
  // Mobile: tahan lama 250ms lalu geser (tidak mengganggu scroll halaman)
  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 250, tolerance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  function schedulePersistOrder(nextList: CategoryRow[]) {
    const normalized = nextList.map((c, idx) => ({ ...c, sortOrder: idx + 1 }));
    setCategories(normalized);

    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
    }

    const seq = ++saveSeqRef.current;
    saveTimerRef.current = setTimeout(async () => {
      try {
        const res = await fetch("/api/categories/reorder", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderedIds: normalized.map((c) => c.id) }),
        });
        if (seq !== saveSeqRef.current) return;
        if (res.ok) {
          lastSavedRef.current = normalized;
        } else {
          setCategories(lastSavedRef.current);
          await swalError("Gagal Mengubah Urutan", "Urutan kategori gagal disimpan.");
        }
      } catch {
        if (seq !== saveSeqRef.current) return;
        setCategories(lastSavedRef.current);
        await swalError("Gagal Mengubah Urutan", "Terjadi kesalahan jaringan.");
      }
    }, 150);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = categories.findIndex((c) => c.id === active.id);
    const newIndex = categories.findIndex((c) => c.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    schedulePersistOrder(arrayMove(categories, oldIndex, newIndex));
  }

  function handleMove(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= categories.length) return;

    schedulePersistOrder(arrayMove(categories, index, targetIndex));
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (newName.trim().length < 2) return;
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName.trim(), group: newGroup }),
      });
      const data = await res.json();
      if (!res.ok) {
        await swalError("Gagal Menambah", data.error || "Gagal menambah kategori.");
        return;
      }
      const created: CategoryRow = {
        id: data.category.id,
        name: data.category.name,
        slug: data.category.slug,
        group: data.category.group,
        sortOrder: categories.length + 1,
        menuCount: data.category._count?.menus ?? 0,
      };
      setCategories((prev) => {
        const updated = [...prev, created];
        lastSavedRef.current = updated;
        return updated;
      });
      setNewName("");
      await swalSuccess("Kategori Ditambahkan", `Kategori "${created.name}" berhasil ditambahkan.`);
    } catch {
      await swalError("Gagal Menambah", "Gagal menghubungi server.");
    }
  }

  function startEdit(cat: CategoryRow) {
    setEditingId(cat.id);
    setEditName(cat.name);
    setEditGroup(cat.group || "Makanan");
  }

  async function handleUpdate(id: number) {
    try {
      const res = await fetch(`/api/categories/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editName.trim(), group: editGroup }),
      });
      const data = await res.json();
      if (!res.ok) {
        await swalError("Gagal Memperbarui", data.error || "Gagal memperbarui kategori.");
        return;
      }
      setCategories((prev) => {
        const updated = prev.map((c) =>
          c.id === id
            ? {
                ...c,
                name: data.category.name,
                slug: data.category.slug,
                group: data.category.group,
              }
            : c
        );
        lastSavedRef.current = updated;
        return updated;
      });
      setEditingId(null);
      await swalSuccess("Kategori Diperbarui", `Kategori "${data.category.name}" berhasil diperbarui.`);
    } catch {
      await swalError("Gagal Memperbarui", "Terjadi kesalahan jaringan.");
    }
  }

  async function handleDelete(cat: CategoryRow) {
    const warn =
      cat.menuCount > 0
        ? `Kategori "${cat.name}" memiliki ${cat.menuCount} menu yang akan ikut terhapus.`
        : `Kategori "${cat.name}" akan dihapus permanen.`;
    const confirmed = await swalConfirmDelete("Hapus Kategori?", warn);
    if (!confirmed) return;

    try {
      const res = await fetch(`/api/categories/${cat.id}`, { method: "DELETE" });
      if (!res.ok) {
        await swalError("Gagal Menghapus", "Gagal menghapus kategori.");
        return;
      }
      setCategories((prev) => {
        const updated = prev
          .filter((c) => c.id !== cat.id)
          .map((c, idx) => ({ ...c, sortOrder: idx + 1 }));
        lastSavedRef.current = updated;
        return updated;
      });
      await swalSuccess("Kategori Dihapus", `Kategori "${cat.name}" berhasil dihapus.`);
    } catch {
      await swalError("Gagal Menghapus", "Gagal menghapus kategori.");
    }
  }

  return (
    <div className="space-y-6">
      {/* Add Category Card */}
      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-[#E6DFD1] bg-white p-5 shadow-sm"
      >
        <h2 className="font-serif text-xl font-bold text-[#2E331D]">Tambah Kategori Baru</h2>
        <p className="mt-1 text-xs text-[#5E6153]">
          Atur urutan tampil dengan cara <strong>klik kiri tahan &amp; geser</strong> di laptop, atau{" "}
          <strong>tahan lama lalu geser</strong> di HP. Urutan langsung tersimpan otomatis.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_160px_auto]">
          <input
            type="text"
            required
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Nama kategori (mis. Pastry, Signature)"
            className="rounded-xl border border-[#E6DFD1] bg-[#FBF9F4] px-3.5 py-2.5 text-sm text-[#2E331D] placeholder:text-[#5E6153]/70 outline-none focus:border-[#B87D4B] focus:bg-white"
          />
          <select
            value={newGroup}
            onChange={(e) => setNewGroup(e.target.value)}
            aria-label="Grup kategori"
            className="rounded-xl border border-[#E6DFD1] bg-[#FBF9F4] px-3.5 py-2.5 text-sm text-[#2E331D] outline-none focus:border-[#B87D4B] focus:bg-white"
          >
            {CATEGORY_GROUPS.map((g) => (
              <option key={g} value={g}>
                Grup: {g}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2E331D] px-5 py-2.5 text-sm font-semibold text-[#F7F3EA] hover:bg-[#3C4226]"
          >
            <Plus className="h-4 w-4" /> Tambah Kategori
          </button>
        </div>
      </form>

      {/* Sortable Drag & Drop Category List */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={categories.map((c) => c.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-3">
            {categories.map((cat, idx) => (
              <SortableCategoryItem
                key={cat.id}
                cat={cat}
                idx={idx}
                total={categories.length}
                isEditing={editingId === cat.id}
                editName={editName}
                editGroup={editGroup}
                onEditNameChange={setEditName}
                onEditGroupChange={setEditGroup}
                onStartEdit={startEdit}
                onSaveEdit={handleUpdate}
                onCancelEdit={() => setEditingId(null)}
                onMove={handleMove}
                onDelete={handleDelete}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}
