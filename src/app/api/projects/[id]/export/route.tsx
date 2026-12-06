import { NextRequest, NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import * as XLSX from "xlsx";
import { verifySession } from "@/lib/dal";
import { getProjectExportData } from "@/lib/documents/prepare";
import {
  CustomerQuotationPdf,
  SupplierRequestPdf,
  InternalChecklistPdf,
  InternalFinancialPdf,
} from "@/lib/documents/pdf-templates";

export type Template = "customer" | "supplier" | "checklist" | "financial";

const TEMPLATE_FILENAMES: Record<Template, string> = {
  customer: "arajanlat",
  supplier: "anyagigenyles",
  checklist: "szerelesi-lista",
  financial: "penzugyi-kimutatas",
};

function rowsForTemplate(
  data: Awaited<ReturnType<typeof getProjectExportData>>,
  template: Template
): Record<string, string | number>[] {
  if (!data) return [];
  if (template === "customer") {
    return data.items.map((i) => ({
      Megnevezés: i.name,
      Mennyiség: i.quantity,
      Egység: i.unit,
      Egységár: i.unitPrice,
      "Összeg (bruttó)": Number(i.gross.toFixed(2)),
    }));
  }
  if (template === "supplier") {
    return data.materialItems.map((i) => ({
      Megnevezés: i.name,
      Cikkszám: i.sku ?? "",
      Mennyiség: i.quantity,
      Egység: i.unit,
      Megjegyzés: i.note ?? "",
    }));
  }
  if (template === "checklist") {
    return data.items.map((i) => ({
      Csoport: i.groupName || i.listName,
      Megnevezés: i.name,
      Mennyiség: i.quantity,
      Egység: i.unit,
      Megjegyzés: i.note ?? "",
    }));
  }
  return data.items.map((i) => ({
    Megnevezés: i.name,
    Mennyiség: i.quantity,
    "Beszerzési ár": i.purchasePrice,
    "Eladási ár": i.unitPrice,
    "Beszerzési összeg": Number(i.purchaseTotal.toFixed(2)),
    "Eladási összeg (nettó)": Number(i.net.toFixed(2)),
    Haszon: Number((i.net - i.purchaseTotal).toFixed(2)),
  }));
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await verifySession();
  const { id } = await params;
  const searchParams = request.nextUrl.searchParams;
  const template = (searchParams.get("template") ?? "customer") as Template;
  const format = searchParams.get("format") ?? "pdf";

  const data = await getProjectExportData(id);
  if (!data) {
    return NextResponse.json({ error: "Projekt nem található" }, { status: 404 });
  }

  const filename = `${TEMPLATE_FILENAMES[template] ?? "export"}-${data.project.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")}`;

  if (format === "csv") {
    const rows = rowsForTemplate(data, template);
    const sheet = XLSX.utils.json_to_sheet(rows);
    const csv = XLSX.utils.sheet_to_csv(sheet);
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}.csv"`,
      },
    });
  }

  if (format === "xlsx") {
    const rows = rowsForTemplate(data, template);
    const sheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, sheet, "Export");
    const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${filename}.xlsx"`,
      },
    });
  }

  const Component =
    template === "supplier"
      ? SupplierRequestPdf
      : template === "checklist"
      ? InternalChecklistPdf
      : template === "financial"
      ? InternalFinancialPdf
      : CustomerQuotationPdf;

  const buffer = await renderToBuffer(<Component data={data} />);
  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${filename}.pdf"`,
    },
  });
}
