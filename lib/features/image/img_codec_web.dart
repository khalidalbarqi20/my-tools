import 'dart:js_interop';
import 'dart:typed_data';

@JS('mtImgEncode')
external JSPromise<JSUint8Array> _mtImgEncode(
    JSUint8Array bytes, JSString fmt, JSNumber quality, JSNumber maxSide);

/// على الويب: التشفير داخل المتصفح (JPG وPNG وWebP حسب دعم المتصفح).
Future<Uint8List> platformCompress(
    Uint8List b, String fmt, int quality, int maxSide) async {
  try {
    final r = await _mtImgEncode(
            b.toJS, fmt.toJS, quality.toJS, maxSide.toJS)
        .toDart;
    return r.toDart;
  } catch (e) {
    var s = '$e';
    s = s.replaceFirst(RegExp(r'^[A-Za-z]*Error: '), '');
    if (s.length > 200) s = s.substring(0, 200);
    throw FormatException('تعذر معالجة الصورة في المتصفح: $s');
  }
}
