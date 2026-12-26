import Swal from "sweetalert2";

const BASE_COLORS = {
  background: "#FBF9F4",
  color: "#2E331D",
  confirmButtonColor: "#2E331D",
  cancelButtonColor: "#7A7E6E",
};

export function swalSuccess(title: string, text?: string) {
  return Swal.fire({
    ...BASE_COLORS,
    icon: "success",
    iconColor: "#3C4226",
    title,
    text,
    confirmButtonText: "OK",
    timer: 2600,
    timerProgressBar: true,
    customClass: {
      popup: "rounded-3xl border border-[#E6DFD1] shadow-xl",
      title: "font-serif text-xl font-bold text-[#2E331D]",
      confirmButton: "rounded-xl px-5 py-2.5 text-sm font-semibold",
    },
  });
}

export function swalError(title: string, text?: string) {
  return Swal.fire({
    ...BASE_COLORS,
    icon: "error",
    iconColor: "#B91C1C",
    title,
    text,
    confirmButtonText: "Tutup",
    confirmButtonColor: "#991B1B",
    customClass: {
      popup: "rounded-3xl border border-[#E6DFD1] shadow-xl",
      title: "font-serif text-xl font-bold text-[#2E331D]",
      confirmButton: "rounded-xl px-5 py-2.5 text-sm font-semibold",
    },
  });
}

export async function swalConfirmDelete(title: string, text: string): Promise<boolean> {
  const result = await Swal.fire({
    ...BASE_COLORS,
    icon: "warning",
    iconColor: "#B87D4B",
    title,
    text,
    showCancelButton: true,
    confirmButtonText: "Ya, Hapus",
    cancelButtonText: "Batal",
    confirmButtonColor: "#B91C1C",
    cancelButtonColor: "#6B705C",
    reverseButtons: true,
    customClass: {
      popup: "rounded-3xl border border-[#E6DFD1] shadow-xl",
      title: "font-serif text-xl font-bold text-[#2E331D]",
      confirmButton: "rounded-xl px-5 py-2.5 text-sm font-semibold",
      cancelButton: "rounded-xl px-5 py-2.5 text-sm font-semibold",
    },
  });
  return result.isConfirmed;
}
