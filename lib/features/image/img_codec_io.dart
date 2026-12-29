import 'dart:typed_data';
import 'package:flutter_image_compress/flutter_image_compress.dart';

/// fmt: jpg | png | webp ، maxSide: 0 = بدون تصغير، أو 1280 / 2048.
Future<Uint8List> platformCompress(
    Uint8List b, String fmt, int quality, int maxSide) {
  final cf = fmt == 'png'
      ? CompressFormat.png
      : (fmt == 'webp' ? CompressFormat.webp : CompressFormat.jpeg);
  final m = maxSide == 1280 ? 1280 : (maxSide == 2048 ? 2048 : 100000);
  return FlutterImageCompress.compressWithList(b,
      minWidth: m, minHeight: m, quality: quality, format: cf);
}
