import type { FinanceEntry } from "@/types/database";

export function exportFinancesToCsv(entries: FinanceEntry[], filename = "sallydabs-finances.csv") {
  const headers = [
    "Date",
    "Type",
    "Category",
    "Description",
    "Amount (NGN)",
    "Reference",
    "Tax Deductible",
    "VAT Included",
  ];

  const escapeCell = (val: string | number | boolean) => {
    const str = String(val ?? "");
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = entries.map((e) =>
    [
      e.entry_date,
      e.entry_type.toUpperCase(),
      e.category,
      e.description,
      e.amount_ngn,
      e.reference || "",
      e.tax_deductible ? "Yes" : "No",
      e.vat_included ? "Yes" : "No",
    ]
      .map(escapeCell)
      .join(",")
  );

  const csvContent = [headers.join(","), ...rows].join("\n");
  const blob = new Blob(["\uFEFF" + csvContent], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
