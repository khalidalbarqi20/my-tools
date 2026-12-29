# يعدّل web/index.html الناتج من flutter create: عنوان عربي، لون الشريط، وتسجيل SW احتياطي.
import re, sys
p = 'web/index.html'
h = open(p, encoding='utf-8').read()
h = re.sub(r'<title>.*?</title>', '<title>أدواتي اليومية</title>', h, count=1, flags=re.S)
h = re.sub(r'(<meta name="apple-mobile-web-app-title" content=")[^"]*(")', r'\1أدواتي\2', h, count=1)
h = re.sub(r'(<meta name="description" content=")[^"]*(")', r'\1كل أدواتك اليومية في مكان واحد\2', h, count=1)
add = ''
if 'name="theme-color"' not in h:
    add += '  <meta name="theme-color" content="#0F1814">\n'
if 'rel="manifest"' not in h:
    add += '  <link rel="manifest" href="manifest.json">\n'
if 'apple-touch-icon' not in h:
    add += '  <link rel="apple-touch-icon" href="icons/Icon-192.png">\n'
if add:
    h = h.replace('</head>', add + '</head>', 1)
if 'mt_img.js' not in h:
    h = h.replace('</head>', '  <script src="mt_img.js"></script>\n</head>', 1)
if 'mt_bg.js' not in h:
    h = h.replace('</head>', '  <script type="module" src="mt_bg.js"></script>\n</head>', 1)
if 'mt_media.js' not in h:
    h = h.replace('</head>', '  <script type="module" src="mt_media.js"></script>\n</head>', 1)
if 'my_tools_sw.js' not in h:
    sw = """  <script>
    // خدمة العمل الخاصة بنا (شرط تثبيت التطبيق). نطاقها /my-tools/ فقط.
    // نحذف خدمة Flutter القديمة إن وُجدت لأنها تتعارض معها وتخزّن نسخًا قديمة من الموقع.
    window.addEventListener('load', async function () {
      if (!('serviceWorker' in navigator)) return;
      try {
        var rs = await navigator.serviceWorker.getRegistrations();
        for (var i = 0; i < rs.length; i++) {
          var w = rs[i].active || rs[i].waiting || rs[i].installing;
          if (w && String(w.scriptURL).indexOf('flutter_service_worker') >= 0) await rs[i].unregister();
        }
      } catch (e) {}
      try { await navigator.serviceWorker.register('my_tools_sw.js', { scope: './' }); } catch (e) {}
    });
  </script>
"""
    h = h.replace('</body>', sw + '</body>', 1)
open(p, 'w', encoding='utf-8').write(h)
print('index.html patched')
