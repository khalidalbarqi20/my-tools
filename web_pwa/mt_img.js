// تشفير الصور داخل المتصفح (JPG / PNG / WebP) وتصغيرها، بدون مكتبات خارجية.
(function () {
  var MIME = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
  function toBlob(cv, type, q) {
    if (cv.convertToBlob) return cv.convertToBlob({ type: type, quality: q });
    return new Promise(function (res, rej) {
      cv.toBlob(function (b) { b ? res(b) : rej(new Error('فشل تشفير الصورة')); }, type, q);
    });
  }
  window.mtImgEncode = async function (bytes, fmt, quality, maxSide) {
    var type = MIME[fmt] || 'image/jpeg';
    var bmp;
    try {
      bmp = await createImageBitmap(new Blob([bytes]));
    } catch (e) {
      throw new Error('هذه الصيغة غير مدعومة في هذا المتصفح. جرّب JPG أو PNG.');
    }
    var w = bmp.width, h = bmp.height;
    if (maxSide > 0 && Math.max(w, h) > maxSide) {
      var k = maxSide / Math.max(w, h);
      w = Math.max(1, Math.round(w * k));
      h = Math.max(1, Math.round(h * k));
    }
    var cv = (typeof OffscreenCanvas !== 'undefined')
      ? new OffscreenCanvas(w, h)
      : Object.assign(document.createElement('canvas'), { width: w, height: h });
    var ctx = cv.getContext('2d');
    if (type === 'image/jpeg') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); }
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bmp, 0, 0, w, h);
    if (bmp.close) bmp.close();
    var q = Math.min(1, Math.max(0.05, quality / 100));
    var blob = await toBlob(cv, type, q);
    if (blob.type && blob.type !== type) {
      throw new Error('هذا المتصفح لا يدعم التصدير بصيغة ' + fmt.toUpperCase() + '، اختر JPG أو PNG.');
    }
    return new Uint8Array(await blob.arrayBuffer());
  };
})();

// تسجيل خدمة العمل من هنا أيضًا (مسار احتياطي مستقل عن السكربت الموجود آخر الصفحة).
(function () {
  if (!('serviceWorker' in navigator)) return;
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('my_tools_sw.js', { scope: './' }).catch(function () {});
  });
})();
