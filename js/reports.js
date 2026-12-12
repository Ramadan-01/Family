import { A, ST, $, esc, fm, f1, f2, QN, cats, catOf, qty, wOf, sizeLbl, perBase, unitP, Q, yQuotes, chosen, persons, pname, yOrders, orderVal, yMoney, acct, holder, nm, baseLbl, can, canAllMoney, custody } from "./app.js";
import { YRS, kgOf } from "./views.js";

const N0 = "#,##0", N1 = "#,##0.0", N2 = "#,##0.00";
export function buildReport(year, sel) {
  const cur = year === A.YEAR, R = { title: `شنط رمضان ${year}`, made: new Date().toLocaleString("ar-EG"), kpis: [], sections: [] };
  const has = k => sel.has(k);
  const H = A.H, s = H.summary[year] || {};
  if (cur) {
    const P = A.P, cart = P.rows.reduce((a, r) => a + r.ct, 0);
    if (has("sum")) R.kpis = [["عدد الشنط", fm(P.N)], ["فلوس الشنط", fm(P.M) + " ج"], ["تكلفة الشنط", fm(P.bags) + " ج"], [P.left >= 0 ? "الباقي" : "الناقص", fm(Math.abs(P.left)) + " ج"], ["تكلفة الشنطة", fm(P.per) + " ج"], ["وزن الشنطة", f1(P.bagKg) + " كجم"], ["مشتريات العيلة", fm(P.pers) + " ج"], ["إجمالي الطلبية", fm(P.all) + " ج"], ["عدد الكراتين", fm(cart)], ["الحمولة", f1(P.gross / 1000) + " طن"]];
    if (has("shop")) R.sections.push({ title: "قائمة الشراء", cols: ["الصنف", "النوع", "التاجر", "العبوة", "العدد في الكرتونة", "الكمية", "منها للعيلة", "سعر الكرتونة", "الإجمالي", "الوزن كجم", "التخزين", "مين دفع"], fmt: [0, 0, 0, 0, N0, N0, N0, N0, N0, N0, 0, 0],
      rows: P.rows.map(r => [r.c.name + (r.role === "split" ? " (جزء)" : r.role === "pers" ? " (للعيلة)" : ""), r.q.brand, r.q.vendor || "", sizeLbl(r.q), r.q.k, r.ct, r.pu || 0, r.q.p, r.cost, Math.round(r.kg), A.SET.loc[r.c.key] || "", A.SET.payer[r.q.id] ? pname(A.SET.payer[r.q.id]) : ""]),
      foot: ["الإجمالي (شامل نقل " + fm(A.SET.fixed) + " ج)", "", "", "", "", cart, "", "", P.all, Math.round(P.net), "", ""] });
    if (has("bag")) { const byCat = {}; P.rows.filter(r => r.role !== "pers").forEach(r => { (byCat[r.c.key] = byCat[r.c.key] || { c: r.c, u: 0 }); byCat[r.c.key].u += r.bagU; });
      R.sections.push({ title: "محتوى الشنطة", cols: ["الصنف", "في كل شنطة", "اتشرى للشنط", "الزيادة", "التوزيع"], fmt: [0, N0, N0, N0, 0], rows: Object.values(byCat).map(x => { const q = qty(x.c), ex = x.u - P.N * q; let t = ex <= 0 ? (ex < 0 ? `ناقص ${fm(-ex)}` : "مظبوطة") : (Math.floor(ex / P.N) ? `كل الشنط ${q + Math.floor(ex / P.N)}` + (ex % P.N ? `، و${fm(ex % P.N)} شنطة ${q + Math.floor(ex / P.N) + 1}` : "") : `${fm(ex)} شنطة تاخد ${q + 1}`); return [x.c.name, q, x.u, ex, t]; }) }); }
    if (has("quotes")) R.sections.push({ title: "كل الأسعار المتسجلة", cols: ["الصنف", "الماركة", "التاجر", "العبوة", "العدد", "البالتة", "سعر الكرتونة", "سعر الوحدة", "سعر الكيلو/اللتر", "الجودة", "مختار", "سجّله", "التاريخ"], fmt: [0, 0, 0, 0, N0, N0, N0, N2, N1, 0, 0, 0, 0],
      rows: yQuotes().sort((a, b) => (catOf(a.cat)?.name || "").localeCompare(catOf(b.cat)?.name || "", "ar") || perBase(a) - perBase(b)).map(q => [catOf(q.cat)?.name || q.cat, q.brand, q.vendor || "", sizeLbl(q), q.k, q.pal || "", q.p, unitP(q), perBase(q), QN[q.qual || 0], chosen(catOf(q.cat) || { key: q.cat }) === q ? "✓" : "", q.byName || "", q.at ? new Date(q.at).toLocaleDateString("ar-EG") : ""]) });
    if (has("money") && (can("money") || canAllMoney())) { const ps = Object.values(persons());
      if (canAllMoney()) {
        R.sections.push({ title: "مساهمات كل فرد (سري)", cols: ["الاسم", "للشنط", "النسبة %", "لطلبه", "قيمة طلبه", "ليه (+) / عليه (−)", "أمانات معاه", "كاش", "تحويل", "الحساب"], fmt: [0, N0, N1, N0, N0, N0, N0, N0, N0, 0], rows: ps.map(p => { const a = acct(p.id); return [p.name, a.bags, a.share, a.pers, a.ov, a.bal, a.cu.others, a.cash, a.tr, a.closed ? "مقفول" : "مفتوح"]; }).filter(r => [1, 3, 4, 6].some(i => r[i])) });
        R.sections.push({ title: "أمانات لسه عند الناس", cols: ["مع مين", "فلوس مين", "المبلغ"], fmt: [0, 0, N0], rows: ps.filter(p => !p.buyer).flatMap(p => Object.entries(custody(p.id).by).map(([o, v]) => [p.name, pname(o), v])) }); }
      R.sections.push({ title: "عهدة المشترين", cols: ["المشتري", "استلم", "اشترى", "مصاريف", "معاه"], fmt: [0, N0, N0, N0, N0], rows: ps.filter(p => p.buyer).map(p => { const h = holder(p.id); return [p.name, h.rec, h.buy, h.exp, h.left]; }) });
      const T = { pay: "دفع", hand: "تسليم", ret: "رجوع", exp: "مصروف" };
      R.sections.push({ title: "حركات الفلوس", cols: ["التاريخ", "الحركة", "صاحب الفلوس", "من", "لـ", "للشنط", "لطلبه", "المبلغ", "كاش", "تحويل", "الحالة", "ملاحظة"], fmt: [0, 0, 0, 0, 0, N0, N0, N0, N0, N0, 0, 0], rows: yMoney(true).sort((a, b) => a.at - b.at).map(m => [new Date(m.at).toLocaleDateString("ar-EG"), T[m.type] || "", m.owner ? pname(m.owner) : "", m.from ? pname(m.from) : (m.type === "pay" ? pname(m.owner) : ""), m.to ? pname(m.to) : (m.type === "ret" ? pname(m.owner) : ""), m.bags || "", m.pers || "", m.type === "pay" ? (+m.bags || 0) + (+m.pers || 0) : +m.amt || 0, m.cash || 0, m.tr || 0, m.status === "pending" ? "مستنية تأكيد" : m.status === "bad" ? "مش مظبوطة" : "متأكدة", m.note || ""]) }); }
    if (has("orders") && can("orders")) R.sections.push({ title: "طلبات العيلة", cols: ["الاسم", "الحالة", "الأصناف", "القيمة"], fmt: [0, 0, 0, N0], rows: yOrders().map(o => [pname(o.mem), ["مسودة", "موافق", "اتنفذ"][o.status || 0], Object.entries(o.items || {}).filter(([, n]) => n > 0).map(([qid, n]) => { const q = Q(qid); return q ? `${catOf(q.cat)?.name || ""} ${q.brand} ${n}` : ""; }).join("، "), orderVal(o)]) });
    if (has("dist") && can("dist")) { const D = (A.SET.dist || {})[A.YEAR] || {}; R.sections.push({ title: "التوزيع", cols: ["الاسم", "عدد الشنط"], fmt: [0, N0], rows: Object.values(persons()).filter(p => D[p.id]).map(p => [p.name, D[p.id]]), foot: ["الإجمالي", Object.values(D).reduce((a, v) => a + (+v || 0), 0)] }); }
  } else {
    if (has("sum")) R.kpis = [["عدد الشنط", fm(s.bags)], ["اتجمع", s.collected ? fm(s.collected) + " ج" : "—"], ["اتصرف", fm(s.spent) + " ج"], ["تكلفة الشنطة", fm(s.perbag) + " ج"], ["وزن الشنطة", f1(s.bagkg) + " كجم"], ["الكيلو في الشنطة", f1(s.perbag / (s.bagkg || 1)) + " ج"]];
    if (has("shop") || has("quotes")) { const it = H.items[year] || {}; R.sections.push({ title: "الأصناف والأسعار", cols: ["الصنف", "الماركة", "الوزن كجم", "العدد في الكرتونة", "في الشنطة", "سعر الكرتونة", "كراتين اتشرت", "الإجمالي", "سعر الكيلو"], fmt: [0, 0, N2, N0, N0, N0, N1, N0, N1], rows: Object.entries(it).map(([k, i]) => k === "نقل" ? ["نقل ومصاريف", "", "", "", "", "", "", i.p, ""] : [nm(k), i.brand || "", i.w || "", i.k || "", i.q || "", i.p || "", i.cartons || "", (i.cartons || 0) * (i.p || 0), kgOf(year, k) || ""]) }); }
  }
  if (has("years")) { const ys = YRS(); R.sections.push({ title: "ملخص السنين", cols: ["السنة", "عدد الشنط", "اتجمع", "اتصرف", "تكلفة الشنطة", "وزن الشنطة كجم", "الكيلو في الشنطة"], fmt: [0, N0, N0, N0, N0, N1, N1], rows: [...ys.map(y => { const x = H.summary[y]; return [String(y), x.bags, x.collected || "", x.spent, x.perbag, x.bagkg, x.perbag / (x.bagkg || 1)]; }), ...(cur ? [[A.YEAR + " (الخطة)", A.P.N, A.P.M, A.P.bags, A.P.per, A.P.bagKg, A.P.per / (A.P.bagKg || 1)]] : [])] }); }
  if (has("heat")) { const ys = [...YRS(), A.YEAR]; const K = ["ارز", "زيت", "سمن", "سكر", "دقيق", "فول", "لوبيا", "مكرونة قلم", "شعرية", "صلصه", "شاي", "بلح", "قمر الدين", "ملح", "شنط"];
    R.sections.push({ title: "سعر الكيلو على مدار السنين", cols: ["الصنف", ...ys.map(y => y === A.YEAR ? y + " (الخطة)" : String(y)), "الزيادة من أول سنة %"], fmt: [0, ...ys.map(() => N1), N0], rows: K.map(k => { const v = ys.map(y => kgOf(y, k)); const f = v.find(x => x), l = [...v].reverse().find(x => x); return [nm(k), ...v.map(x => x == null ? "" : x), f && l ? (l - f) / f * 100 : ""]; }) }); }
  R.sections.forEach(S => { if (!S.rows.length) { S.rows = [["مفيش بيانات لسه", ...S.cols.slice(1).map(() => "")]]; S.foot = null; } });
  return R;
}

/* ---------- Excel ---------- */
let XL = null;
function loadXL() { if (XL) return XL; XL = new Promise((res, rej) => { const s = document.createElement("script"); s.src = "https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js"; s.onload = () => res(window.ExcelJS); s.onerror = rej; document.head.appendChild(s); }); return XL; }
export async function exportExcel(R, asBlob) {
  const X = await loadXL(); const wb = new X.Workbook(); wb.creator = "شنط رمضان"; wb.created = new Date();
  const NAVY = "FF13234A", GOLD = "FFF5C451", ZEB = "FFF6F3EC";
  const sheetName = t => t.replace(/[\\/*?:[\]]/g, "").slice(0, 31);
  const title = (ws, t, n) => { ws.mergeCells(1, 1, 1, Math.max(2, n)); const c = ws.getCell(1, 1); c.value = t; c.font = { name: "Arial", size: 16, bold: true, color: { argb: "FF8E1520" } }; c.alignment = { horizontal: "right" }; ws.getRow(1).height = 26; ws.mergeCells(2, 1, 2, Math.max(2, n)); const d = ws.getCell(2, 1); d.value = "اتعمل " + R.made; d.font = { name: "Arial", size: 10, color: { argb: "FF666666" } }; d.alignment = { horizontal: "right" }; };
  // summary sheet
  const ws0 = wb.addWorksheet("الملخص", { views: [{ rightToLeft: true }] }); title(ws0, R.title, 2);
  ws0.getColumn(1).width = 26; ws0.getColumn(2).width = 22;
  R.kpis.forEach(([l, v], i) => { const r = ws0.getRow(4 + i); r.getCell(1).value = l; r.getCell(2).value = v; r.getCell(1).font = { name: "Arial", color: { argb: "FF555555" } }; r.getCell(2).font = { name: "Arial", bold: true, size: 13 }; r.getCell(2).alignment = { horizontal: "right" }; [1, 2].forEach(c => r.getCell(c).border = { bottom: { style: "thin", color: { argb: "FFDDDDDD" } } }); });
  if (!R.kpis.length) ws0.getCell(4, 1).value = "اختار قسم «الملخص» عشان الأرقام الرئيسية تظهر هنا.";
  R.sections.forEach(S => {
    const ws = wb.addWorksheet(sheetName(S.title), { views: [{ rightToLeft: true, state: "frozen", ySplit: 3 }] }); const n = S.cols.length; title(ws, S.title, n);
    const hr = ws.getRow(3); S.cols.forEach((c, i) => { const cell = hr.getCell(i + 1); cell.value = c; cell.font = { name: "Arial", bold: true, color: { argb: "FFFFFFFF" } }; cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: NAVY } }; cell.alignment = { horizontal: "center", vertical: "middle", wrapText: true }; cell.border = { bottom: { style: "medium", color: { argb: GOLD } } }; }); hr.height = 30;
    S.rows.forEach((row, ri) => { const r = ws.getRow(4 + ri); row.forEach((v, i) => { const cell = r.getCell(i + 1); cell.value = (typeof v === "number" && !isFinite(v)) ? "" : v; cell.font = { name: "Arial" }; if (S.fmt && S.fmt[i] && typeof v === "number") { cell.numFmt = S.fmt[i]; cell.alignment = { horizontal: "center" }; } if (ri % 2) cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: ZEB } }; }); });
    if (S.foot) { const r = ws.getRow(4 + S.rows.length); S.foot.forEach((v, i) => { const cell = r.getCell(i + 1); cell.value = v; cell.font = { name: "Arial", bold: true }; cell.border = { top: { style: "medium", color: { argb: GOLD } } }; if (typeof v === "number") { cell.numFmt = N0; cell.alignment = { horizontal: "center" }; } }); }
    for (let i = 0; i < n; i++) { let w = String(S.cols[i] || "").length; S.rows.forEach(r => { const v = r[i]; const l = typeof v === "number" ? fm(v).length + 2 : String(v ?? "").length; if (l > w) w = l; }); ws.getColumn(i + 1).width = Math.min(48, Math.max(9, w + 3)); }
    ws.autoFilter = { from: { row: 3, column: 1 }, to: { row: 3 + S.rows.length, column: n } };
    ws.pageSetup = { orientation: n > 7 ? "landscape" : "portrait", fitToPage: true, fitToWidth: 1, fitToHeight: 0, paperSize: 9 };
  });
  const buf = await wb.xlsx.writeBuffer(); const blob = new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  if (asBlob) return blob;
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `${R.title} - تقرير.xlsx`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}

/* ---------- PDF (print) ---------- */
export function exportPDF(R) {
  const cell = (v, f) => typeof v === "number" ? (f === N2 ? f2(v) : f === N1 ? f1(v) : fm(v)) : esc(v ?? "");
  $("print").innerHTML = `<h1>${esc(R.title)}</h1><div class="meta">تقرير اتعمل ${esc(R.made)}</div>${R.kpis.length ? `<div class="kp">${R.kpis.map(([l, v]) => `<div><small>${esc(l)}</small><b>${esc(v)}</b></div>`).join("")}</div>` : ""}` +
    R.sections.map(S => `<h2>${esc(S.title)}</h2><table><thead><tr>${S.cols.map(c => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${S.rows.map(r => `<tr>${r.map((v, i) => `<td>${cell(v, S.fmt && S.fmt[i])}</td>`).join("")}</tr>`).join("")}${S.foot ? `<tr>${S.foot.map(v => `<td><b>${cell(v)}</b></td>`).join("")}</tr>` : ""}</tbody></table>`).join("");
  const t = document.title; document.title = `${R.title} - تقرير`; setTimeout(() => { window.print(); setTimeout(() => document.title = t, 1000); }, 100);
}
