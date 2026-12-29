// إزالة الخلفية داخل المتصفح (بدون سيرفر وبدون رفع الصور): Transformers.js.
// النموذج الأساسي Xenova/modnet (Apache-2.0، ~26MB، مختبَر رسميًا مع خط المعالجة background-removal) وهو للأشخاص،
// ويُجرَّب بعده ormbg كاحتياطي. أول استخدام ينزّل النموذج ثم يُحفظ في كاش المتصفح.
const TJS = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1';
const MAX_SIDE = 1024; // تصغير الصورة قبل التحليل يوفّر ذاكرة الجوال
const CANDIDATES = [
  { id: 'Xenova/modnet', dtype: 'fp32' },
  { id: 'onnx-community/ormbg-ONNX', dtype: 'q8' },
];

let lib = null;
const loaded = {};   // id -> pipeline
const failed = {};   // id -> true

async function getLib() {
  if (!lib) {
    lib = import(TJS).then((m) => {
      m.env.allowLocalModels = false;
      try { m.env.backends.onnx.wasm.proxy = true; } catch (_) {}
      return m;
    }).catch((e) => { lib = null; throw e; });
  }
  return lib;
}

async function shrink(bytes) {
  const bmp = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
  const k = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  const w = Math.max(1, Math.round(bmp.width * k));
  const h = Math.max(1, Math.round(bmp.height * k));
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  c.getContext('2d').drawImage(bmp, 0, 0, w, h);
  if (bmp.close) bmp.close();
  return await new Promise((res, rej) =>
    c.toBlob((b) => (b ? res(b) : rej(new Error('تعذر قراءة الصورة'))), 'image/png'));
}

function toMask(out) {
  if (Array.isArray(out)) out = out[0];
  const w = out.width, h = out.height, c = out.channels, d = out.data;
  if (!w || !h || !d) throw new Error('نتيجة فارغة من النموذج');
  const a = new Uint8Array(w * h);
  if (c === 4) { for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3]; }
  else if (c === 1) { for (let i = 0; i < a.length; i++) a[i] = d[i]; }
  else { for (let i = 0; i < a.length; i++) a[i] = d[i * c]; }
  return { w, h, a };
}

// تُرجع { w, h, a } حيث a = Uint8Array لقناع الشفافية (0..255) بحجم w*h.
window.mtRemoveBg = async function (pngBytes) {
  const { pipeline } = await getLib();
  const blob = await shrink(pngBytes);
  const url = URL.createObjectURL(blob);
  let last = null;
  try {
    for (const c of CANDIDATES) {
      if (failed[c.id]) continue;
      try {
        if (!loaded[c.id]) loaded[c.id] = await pipeline('background-removal', c.id, { dtype: c.dtype });
        return toMask(await loaded[c.id](url));
      } catch (e) {
        failed[c.id] = true;
        delete loaded[c.id];
        last = e;
      }
    }
  } finally {
    URL.revokeObjectURL(url);
  }
  throw last || new Error('تعذر تحميل نموذج إزالة الخلفية');
};
