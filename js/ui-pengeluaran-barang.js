// ---------- Pengeluaran per Jenis Barang (koperasi) — pecahan dari Laporan Keuangan Koperasi ----------
// Pakai computeKoperasiKeuangan() & buildBreakdownPengeluaran() yang sama dengan Laporan Keuangan Koperasi,
// supaya angkanya selalu konsisten antar halaman.
import { formatRupiah, escapeHtml, monthRange, wireDatePresets } from './utils.js';
import { computeKoperasiKeuangan, buildBreakdownPengeluaran } from './ui-laporan-keuangan-koperasi.js';
import { downloadCsv, dateRangeFileTag } from './csv-export.js';

function rowsHtml(rows) {
  return rows.length === 0
    ? `<div class="empty-state">Tidak ada barang yang cocok.</div>`
    : rows.map(r => `
      <div class="fin-row">
        <div class="fin-name">${escapeHtml(r.nama)}</div>
        <div class="fin-qty">${r.jumlah} ${escapeHtml(r.satuan)}</div>
        <div class="fin-total">${formatRupiah(r.total)}</div>
      </div>
    `).join('');
}

export function renderPengeluaranBarang() {
  const el = document.getElementById('pkbBreakdown');
  if (!el) return;
  const dari = document.getElementById('pkbFilterDari').value;
  const sampai = document.getElementById('pkbFilterSampai').value;
  const data = computeKoperasiKeuangan(dari, sampai);

  document.getElementById('pkbTotalPengeluaran').textContent = formatRupiah(data.totalPengeluaran);

  const cari = (document.getElementById('pkbCariBahan')?.value || '').trim().toLowerCase();
  let rows = buildBreakdownPengeluaran(data.pembelian);
  if (cari) rows = rows.filter(r => r.nama.toLowerCase().includes(cari));
  el.innerHTML = rowsHtml(rows);
}

export function downloadPengeluaranBarangCsv() {
  const dari = document.getElementById('pkbFilterDari').value;
  const sampai = document.getElementById('pkbFilterSampai').value;
  const data = computeKoperasiKeuangan(dari, sampai);
  const rows = buildBreakdownPengeluaran(data.pembelian);

  if (rows.length === 0) {
    alert('Tidak ada data pembelian untuk rentang tanggal ini.');
    return;
  }

  const headers = ['Barang', 'Jumlah Dibeli', 'Satuan', 'Total (Rp)'];
  const csvRows = rows.map(r => [r.nama, r.jumlah, r.satuan, r.total]);
  csvRows.push([]);
  csvRows.push(['TOTAL PENGELUARAN', '', '', data.totalPengeluaran]);
  downloadCsv(`Pengeluaran-per-Barang-${dateRangeFileTag(dari, sampai)}.csv`, headers, csvRows);
}

export function initPengeluaranBarangEvents() {
  const { dari, sampai } = monthRange();
  document.getElementById('pkbFilterDari').value = dari;
  document.getElementById('pkbFilterSampai').value = sampai;
  document.getElementById('pkbFilterDari').addEventListener('change', renderPengeluaranBarang);
  document.getElementById('pkbFilterSampai').addEventListener('change', renderPengeluaranBarang);
  wireDatePresets('pkbFilterDari', 'pkbFilterSampai', renderPengeluaranBarang);
  document.getElementById('pkbCariBahan').addEventListener('input', renderPengeluaranBarang);
  document.getElementById('btnPkbFilterReset').addEventListener('click', () => {
    document.getElementById('pkbFilterDari').value = '';
    document.getElementById('pkbFilterSampai').value = '';
    document.getElementById('pkbCariBahan').value = '';
    renderPengeluaranBarang();
  });
  document.getElementById('btnDownloadPkbCsv').addEventListener('click', downloadPengeluaranBarangCsv);
}
