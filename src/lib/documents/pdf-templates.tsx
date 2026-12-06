import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import type { ProjectExportData } from "@/lib/documents/prepare";

const styles = StyleSheet.create({
  page: { padding: 36, fontSize: 10, fontFamily: "Helvetica", color: "#10182b" },
  headerRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 20 },
  companyName: { fontSize: 16, fontWeight: 700, color: "#0b3a6e" },
  small: { fontSize: 9, color: "#64748b" },
  title: { fontSize: 14, fontWeight: 700, marginBottom: 4 },
  section: { marginBottom: 14 },
  table: { display: "flex", width: "100%", borderTop: "1pt solid #e2e8f0" },
  rowHeader: {
    flexDirection: "row",
    backgroundColor: "#f5f7fa",
    paddingVertical: 6,
    paddingHorizontal: 4,
    fontWeight: 700,
    fontSize: 9,
  },
  row: {
    flexDirection: "row",
    paddingVertical: 5,
    paddingHorizontal: 4,
    borderBottom: "0.5pt solid #e2e8f0",
    fontSize: 9,
  },
  colName: { flexGrow: 1, flexBasis: 0 },
  colSm: { width: 50, textAlign: "right" },
  colMd: { width: 70, textAlign: "right" },
  totalsBox: { marginTop: 10, alignSelf: "flex-end", width: 220 },
  totalRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 3 },
  totalLabel: { color: "#64748b" },
  grandTotal: { fontSize: 12, fontWeight: 700, color: "#0b3a6e" },
  footer: { position: "absolute", bottom: 24, left: 36, right: 36, fontSize: 8, color: "#94a3b8" },
  pageNumber: { position: "absolute", bottom: 24, right: 36, fontSize: 8, color: "#94a3b8" },
});

function money(n: number) {
  return `${n.toFixed(2)} RON`;
}

function Header({ data, documentTitle }: { data: ProjectExportData; documentTitle: string }) {
  return (
    <View style={styles.headerRow}>
      <View>
        <Text style={styles.companyName}>{data.company?.companyName ?? "Dobinstal"}</Text>
        {data.company?.address && <Text style={styles.small}>{data.company.address}</Text>}
        {data.company?.phone && <Text style={styles.small}>{data.company.phone}</Text>}
        {data.company?.email && <Text style={styles.small}>{data.company.email}</Text>}
      </View>
      <View style={{ alignItems: "flex-end" }}>
        <Text style={styles.title}>{documentTitle}</Text>
        <Text style={styles.small}>Dátum: {new Date().toLocaleDateString("hu-HU")}</Text>
        <Text style={styles.small}>Projekt: {data.project.name}</Text>
      </View>
    </View>
  );
}

function Footer() {
  return (
    <Text
      style={styles.pageNumber}
      render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`}
      fixed
    />
  );
}

/** Template A — customer-facing quotation. Prices only, no internal costs. */
export function CustomerQuotationPdf({ data }: { data: ProjectExportData }) {
  const customerLabel = data.project.customer.name || data.project.customer.phone || "Ügyfél";
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Header data={data} documentTitle="Árajánlat" />
        <View style={styles.section}>
          <Text style={{ fontWeight: 700 }}>Ügyfél: {customerLabel}</Text>
          {data.project.customer.address && <Text style={styles.small}>{data.project.customer.address}</Text>}
          {data.project.customer.phone && <Text style={styles.small}>{data.project.customer.phone}</Text>}
        </View>

        <View style={styles.table}>
          <View style={styles.rowHeader}>
            <Text style={styles.colName}>Megnevezés</Text>
            <Text style={styles.colSm}>Menny.</Text>
            <Text style={styles.colSm}>Egys.</Text>
            <Text style={styles.colMd}>Egységár</Text>
            <Text style={styles.colMd}>Összeg</Text>
          </View>
          {data.items.map((item) => (
            <View style={styles.row} key={item.id}>
              <Text style={styles.colName}>{item.name}</Text>
              <Text style={styles.colSm}>{item.quantity}</Text>
              <Text style={styles.colSm}>{item.unit}</Text>
              <Text style={styles.colMd}>{money(item.unitPrice)}</Text>
              <Text style={styles.colMd}>{money(item.gross)}</Text>
            </View>
          ))}
          {data.visitsTotal > 0 && (
            <View style={styles.row}>
              <Text style={styles.colName}>Helyszíni felmérés</Text>
              <Text style={styles.colSm}></Text>
              <Text style={styles.colSm}></Text>
              <Text style={styles.colMd}></Text>
              <Text style={styles.colMd}>{money(data.visitsTotal)}</Text>
            </View>
          )}
        </View>

        <View style={styles.totalsBox}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Nettó összesen</Text>
            <Text>{money(data.netTotal)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={[styles.totalLabel, styles.grandTotal]}>Végösszeg (bruttó)</Text>
            <Text style={styles.grandTotal}>{money(data.grossTotal)}</Text>
          </View>
        </View>

        <View style={{ marginTop: 24 }}>
          <Text style={{ fontWeight: 700, marginBottom: 4 }}>Fizetési feltételek</Text>
          <Text style={styles.small}>
            {data.company?.quotationTerms ??
              "Az anyagár 100%-os előleg befizetésével rögzíthető. A munkadíj 20%-a előlegként szükséges a kivitelezés lefoglalásához."}
          </Text>
        </View>

        <Text style={styles.footer}>
          {data.company?.companyName ?? "Dobinstal"} — Ez az árajánlat {new Date().toLocaleDateString("hu-HU")} napon kelt.
        </Text>
        <Footer />
      </Page>
    </Document>
  );
}

/** Template B — supplier material request. No prices, margins or customer data. */
export function SupplierRequestPdf({ data }: { data: ProjectExportData }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Header data={data} documentTitle="Anyagigénylés" />
        <View style={styles.table}>
          <View style={styles.rowHeader}>
            <Text style={styles.colName}>Megnevezés</Text>
            <Text style={styles.colMd}>Cikkszám</Text>
            <Text style={styles.colSm}>Menny.</Text>
            <Text style={styles.colSm}>Egys.</Text>
          </View>
          {data.materialItems.map((item) => (
            <View style={styles.row} key={item.id}>
              <Text style={styles.colName}>{item.name}</Text>
              <Text style={styles.colMd}>{item.sku ?? ""}</Text>
              <Text style={styles.colSm}>{item.quantity}</Text>
              <Text style={styles.colSm}>{item.unit}</Text>
            </View>
          ))}
        </View>
        <Footer />
      </Page>
    </Document>
  );
}

/** Template C — internal installation checklist. */
export function InternalChecklistPdf({ data }: { data: ProjectExportData }) {
  const groups = Array.from(new Set(data.items.map((i) => i.groupName || i.listName)));
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Header data={data} documentTitle="Belső szerelési lista" />
        {groups.map((group) => (
          <View key={group} style={styles.section}>
            <Text style={{ fontWeight: 700, marginBottom: 4 }}>{group}</Text>
            <View style={styles.table}>
              <View style={styles.rowHeader}>
                <Text style={{ width: 16 }}></Text>
                <Text style={styles.colName}>Megnevezés</Text>
                <Text style={styles.colSm}>Menny.</Text>
                <Text style={styles.colSm}>Egys.</Text>
                <Text style={{ width: 120 }}>Megjegyzés</Text>
              </View>
              {data.items
                .filter((i) => (i.groupName || i.listName) === group)
                .map((item) => (
                  <View style={styles.row} key={item.id}>
                    <Text style={{ width: 16 }}>☐</Text>
                    <Text style={styles.colName}>{item.name}</Text>
                    <Text style={styles.colSm}>{item.quantity}</Text>
                    <Text style={styles.colSm}>{item.unit}</Text>
                    <Text style={{ width: 120 }}>{item.note ?? ""}</Text>
                  </View>
                ))}
            </View>
          </View>
        ))}
        <Footer />
      </Page>
    </Document>
  );
}

/** Template D — internal financial breakdown with margins. Never share externally. */
export function InternalFinancialPdf({ data }: { data: ProjectExportData }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Header data={data} documentTitle="Belső pénzügyi kimutatás (bizalmas)" />
        <View style={styles.table}>
          <View style={styles.rowHeader}>
            <Text style={styles.colName}>Megnevezés</Text>
            <Text style={styles.colSm}>Menny.</Text>
            <Text style={styles.colMd}>Beszerzési ár</Text>
            <Text style={styles.colMd}>Eladási ár</Text>
            <Text style={styles.colMd}>Haszon</Text>
          </View>
          {data.items.map((item) => (
            <View style={styles.row} key={item.id}>
              <Text style={styles.colName}>{item.name}</Text>
              <Text style={styles.colSm}>{item.quantity}</Text>
              <Text style={styles.colMd}>{money(item.purchaseTotal)}</Text>
              <Text style={styles.colMd}>{money(item.net)}</Text>
              <Text style={styles.colMd}>{money(item.net - item.purchaseTotal)}</Text>
            </View>
          ))}
        </View>
        <View style={styles.totalsBox}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Beszerzési összérték</Text>
            <Text>{money(data.purchaseTotal)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Eladási összérték (nettó)</Text>
            <Text>{money(data.netTotal)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={[styles.totalLabel, styles.grandTotal]}>Várható haszon</Text>
            <Text style={styles.grandTotal}>{money(data.profit)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Befizetve / Egyenleg</Text>
            <Text>
              {money(data.paidTotal)} / {money(data.balance)}
            </Text>
          </View>
        </View>
        <Footer />
      </Page>
    </Document>
  );
}
