import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const app = read("assets/app.js");
const home = read("index.html");
const account = read("account.html");
const blogIndex = read("blog/index.html");
const blogArticle = read("blog/panduan-belajar-skd-cpns-2026-dari-nol/index.html");

test("the main learning surface clearly distinguishes government references from editorial practice content", () => {
  assert.match(home, /Rujukan resmi pemerintah/);
  assert.match(home, /bukan naskah soal resmi BKN\/PANRB/);
  assert.match(home, /ikuti pengumuman terbaru dari BKN/);
  assert.match(account, /Catatan rujukan seleksi/);
  assert.match(blogIndex, /bukan naskah resmi BKN\/PANRB/);
  assert.match(blogArticle, /bukan naskah resmi BKN\/PANRB/);
});

test("the displayed SKD subject labels and ordering follow KepmenPANRB 674/2026", () => {
  assert.match(app, /Empat Konsensus Kebangsaan/);
  assert.match(app, /Adaptasi terhadap Perkembangan TIK/);
  assert.ok(app.indexOf("{k:'sil'") < app.indexOf("{k:'ind'"));
  assert.ok(app.indexOf("{k:'ind'") < app.indexOf("{k:'ana'"));
  assert.ok(app.indexOf("{k:'fse'") < app.indexOf("{k:'fan'"));
  assert.match(app, /Perbandingan kuantitatif mengukur kemampuan menarik kesimpulan berdasarkan dua atau tiga data kuantitatif/);
  assert.doesNotMatch(app, /const KD\s*=|kd\(/);
  assert.doesNotMatch(app.toLowerCase(), /kecukupan data/);
});

test("general and special needs thresholds are shown with the right context", () => {
  assert.match(home, /TWK ≥65, TIU ≥80, dan TKP ≥166/);
  assert.match(home, /Cum laude dan diaspora:<\/strong> nilai kumulatif SKD minimal 311 dan TIU minimal 85/);
  assert.match(home, /Penyandang disabilitas dan putra\/putri Papua:<\/strong> nilai kumulatif SKD minimal 286 dan TIU minimal 60/);
  assert.match(home, /550<\/b><span>skor maksimal<\/span>/);
  assert.doesNotMatch(home, /311<\/b><span>total ambang/);
});

test("the app does not show an unsupported exact SKD date or imply official selection results", () => {
  assert.doesNotMatch(home, /skd-countdown-dialog|hari ke SKD|2 Februari 2027/);
  assert.doesNotMatch(app, /SKD_START_AT|initSkdCountdown|2027-02-02/);
  assert.match(home, /rencana SKD\/SKB 2027/);
  assert.match(app, /Memenuhi indikator simulasi ambang batas kebutuhan umum/);
  assert.match(app, /Memenuhi ambang umum/);
});

test("the 1,100-question Batch 02 bank is disclosed as independent and still under substantive review", () => {
  const context = { window: {} };
  vm.runInNewContext(read("question-bank/batch-02.js"), context, { filename: "batch-02.js" });
  const bank = context.window.SKD_BATCH_02;
  assert.equal(bank.question_count, 1100);
  assert.equal(bank.questions.length, 1100);
  assert.equal(bank.official_question_bank, false);
  assert.equal(bank.content_review_status, "review_required");
  assert.match(bank.editorial_notice, /Bukan soal resmi/);
  assert.match(app, /isi bank editorial masih ditinjau bertahap/);
});
