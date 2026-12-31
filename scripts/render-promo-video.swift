import CoreGraphics
import CoreText
import Foundation
import ImageIO
import UniformTypeIdentifiers

struct Keyframe {
  let at: Double
  let value: Double
  let ease: String
  let bezier: [Double]?
}

enum AnimValue {
  case constant(Double)
  case keys([Keyframe])

  func eval(localFrame: Double) -> Double {
    switch self {
    case .constant(let v):
      return v
    case .keys(let list):
      guard let first = list.first else { return 0 }
      if localFrame <= first.at { return first.value }
      guard let last = list.last else { return first.value }
      if localFrame >= last.at { return last.value }

      for i in 0..<(list.count - 1) {
        let a = list[i]
        let b = list[i + 1]
        if localFrame >= a.at && localFrame <= b.at {
          if a.ease == "hold" || b.at == a.at {
            return a.value
          }
          let u = (localFrame - a.at) / (b.at - a.at)
          let eased: Double
          if a.ease == "smooth" {
            eased = u * u * (3.0 - 2.0 * u)
          } else if a.ease == "bezier", let p = a.bezier, p.count == 4 {
            eased = evalCubicBezier(x: u, x1: p[0], y1: p[1], x2: p[2], y2: p[3])
          } else {
            eased = u
          }
          return a.value + (b.value - a.value) * eased
        }
      }
      return last.value
    }
  }
}

func cubicBezierAxis(_ t: Double, _ p1: Double, _ p2: Double) -> Double {
  let mt = 1.0 - t
  return 3.0 * mt * mt * t * p1 + 3.0 * mt * t * t * p2 + t * t * t
}

func evalCubicBezier(x: Double, x1: Double, y1: Double, x2: Double, y2: Double) -> Double {
  var lo = 0.0
  var hi = 1.0
  var mid = x
  for _ in 0..<24 {
    mid = 0.5 * (lo + hi)
    let bx = cubicBezierAxis(mid, x1, x2)
    if bx < x {
      lo = mid
    } else {
      hi = mid
    }
  }
  return cubicBezierAxis(mid, y1, y2)
}

struct ClipTransform {
  let opacity: AnimValue
  let tx: AnimValue
  let ty: AnimValue
  let scaleX: AnimValue
  let scaleY: AnimValue
}

enum MediaItem {
  case image(CGImage)
  case solid(color: CGColor, radius: CGFloat)
  case text(content: String, size: CGFloat, color: CGColor, weight: String, align: CTTextAlignment)
}

struct Clip {
  let id: String
  let order: Int
  let track: Int
  let src: String
  let at: Int
  let duration: Int
  let rect: CGRect?
  let fit: String
  let transform: ClipTransform
}

func parseHexColor(_ hex: String) -> CGColor {
  var cleaned = hex.trimmingCharacters(in: .whitespacesAndNewlines)
  if cleaned.hasPrefix("#") {
    cleaned.removeFirst()
  }
  guard cleaned.count == 6, let value = UInt32(cleaned, radix: 16) else {
    return CGColor(red: 0, green: 0, blue: 0, alpha: 1)
  }
  let r = CGFloat((value >> 16) & 0xFF) / 255.0
  let g = CGFloat((value >> 8) & 0xFF) / 255.0
  let b = CGFloat(value & 0xFF) / 255.0
  let space = CGColorSpace(name: CGColorSpace.sRGB)!
  return CGColor(colorSpace: space, components: [r, g, b, 1.0])!
}

func parseAnimValue(_ raw: Any?, defaultValue: Double) -> AnimValue {
  if let num = raw as? NSNumber {
    return .constant(num.doubleValue)
  }
  guard let arr = raw as? [[String: Any]] else {
    return .constant(defaultValue)
  }
  let keys: [Keyframe] = arr.compactMap { entry in
    guard let at = (entry["at"] as? NSNumber)?.doubleValue,
      let value = (entry["value"] as? NSNumber)?.doubleValue
    else {
      return nil
    }
    let ease = (entry["ease"] as? String) ?? "linear"
    let bezier = (entry["bezier"] as? [NSNumber])?.map(\.doubleValue)
    return Keyframe(at: at, value: value, ease: ease, bezier: bezier)
  }
  return keys.isEmpty ? .constant(defaultValue) : .keys(keys)
}

func parseAlign(_ raw: String?) -> CTTextAlignment {
  switch raw {
  case "center": return .center
  case "right": return .right
  default: return .left
  }
}

func loadCGImage(at url: URL) -> CGImage? {
  guard let src = CGImageSourceCreateWithURL(url as CFURL, nil) else {
    return nil
  }
  return CGImageSourceCreateImageAtIndex(src, 0, nil)
}

let availableFontNames: Set<String> = {
  let collection = CTFontCollectionCreateFromAvailableFonts(nil)
  let descriptors = CTFontCollectionCreateMatchingFontDescriptors(collection) as? [CTFontDescriptor] ?? []
  var names = Set<String>()
  for desc in descriptors {
    if let name = CTFontDescriptorCopyAttribute(desc, kCTFontNameAttribute) as? String {
      names.insert(name)
    }
  }
  return names
}()

func resolveFont(size: CGFloat, weight: String) -> CTFont {
  let isBold = weight == "bold" || weight == "semibold"
  let candidates = isBold
    ? ["PlusJakartaSans-Bold", "PlusJakartaSans-SemiBold", "HelveticaNeue-Bold"]
    : ["PlusJakartaSans-Regular", "HelveticaNeue"]
  for name in candidates where availableFontNames.contains(name) {
    return CTFontCreateWithName(name as CFString, size, nil)
  }
  let base = CTFontCreateUIFontForLanguage(.system, size, nil) ?? CTFontCreateWithName("Helvetica" as CFString, size, nil)
  if isBold, let bold = CTFontCreateCopyWithSymbolicTraits(base, size, nil, .boldTrait, .boldTrait) {
    return bold
  }
  return base
}

func parseFramesArg(_ raw: String, totalFrames: Int) -> [Int] {
  raw.split(separator: ",").compactMap { token in
    guard let value = Int(token.trimmingCharacters(in: .whitespaces)) else { return nil }
    return (0..<totalFrames).contains(value) ? value : nil
  }
}

func drawClip(_ clip: Clip, media: MediaItem, ctx: CGContext, canvasH: CGFloat, frame: Int) {
  let localFrame = Double(frame - clip.at)
  let opacity = max(0.0, min(1.0, clip.transform.opacity.eval(localFrame: localFrame)))
  if opacity <= 0.001 { return }

  let tx = CGFloat(clip.transform.tx.eval(localFrame: localFrame))
  let ty = CGFloat(clip.transform.ty.eval(localFrame: localFrame))
  let sx = CGFloat(clip.transform.scaleX.eval(localFrame: localFrame))
  let sy = CGFloat(clip.transform.scaleY.eval(localFrame: localFrame))

  ctx.saveGState()
  ctx.setAlpha(CGFloat(opacity))

  let baseRect = clip.rect ?? CGRect(x: 0, y: 0, width: CGFloat(ctx.width), height: canvasH)
  let cgRect = CGRect(
    x: baseRect.origin.x + tx,
    y: canvasH - (baseRect.origin.y + ty) - baseRect.height,
    width: baseRect.width,
    height: baseRect.height
  )
  let center = CGPoint(x: cgRect.midX, y: cgRect.midY)

  switch media {
  case .solid(let color, let radius):
    ctx.translateBy(x: center.x, y: center.y)
    ctx.scaleBy(x: sx, y: sy)
    ctx.translateBy(x: -center.x, y: -center.y)
    ctx.setFillColor(color)
    if clip.id.hasSuffix("_frame") {
      let shadowColor = CGColor(colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!, components: [0.08, 0.08, 0.07, 0.12])!
      ctx.setShadow(offset: CGSize(width: 0, height: -12), blur: 32, color: shadowColor)
    }
    if radius > 0 {
      let clamped = min(radius, min(cgRect.width, cgRect.height) / 2.0)
      let path = CGPath(roundedRect: cgRect, cornerWidth: clamped, cornerHeight: clamped, transform: nil)
      ctx.addPath(path)
      ctx.fillPath()
    } else {
      ctx.fill(cgRect)
    }

  case .image(let image):
    let clipRadius: CGFloat = min(14.0, min(cgRect.width, cgRect.height) / 2.0)
    let clipPath = CGPath(roundedRect: cgRect, cornerWidth: clipRadius, cornerHeight: clipRadius, transform: nil)
    ctx.addPath(clipPath)
    ctx.clip()

    ctx.translateBy(x: center.x, y: center.y)
    ctx.scaleBy(x: sx, y: sy)
    ctx.translateBy(x: -center.x, y: -center.y)
    ctx.interpolationQuality = .high

    let imgW = CGFloat(image.width)
    let imgH = CGFloat(image.height)
    let scale = clip.fit == "cover"
      ? max(cgRect.width / imgW, cgRect.height / imgH)
      : min(cgRect.width / imgW, cgRect.height / imgH)
    let drawW = imgW * scale
    let drawH = imgH * scale
    let drawRect = CGRect(
      x: cgRect.origin.x + (cgRect.width - drawW) / 2.0,
      y: cgRect.origin.y + (cgRect.height - drawH) / 2.0,
      width: drawW,
      height: drawH
    )
    ctx.draw(image, in: drawRect)

  case .text(let content, let size, let color, let weight, let align):
    let font = resolveFont(size: size, weight: weight)
    var alignment = align
    var lineSpacing: CGFloat = size * 0.28
    let paragraph = withUnsafeBytes(of: &alignment) { alignBytes in
      withUnsafeBytes(of: &lineSpacing) { spacingBytes in
        var settings = [
          CTParagraphStyleSetting(
            spec: .alignment,
            valueSize: alignBytes.count,
            value: alignBytes.baseAddress!
          ),
          CTParagraphStyleSetting(
            spec: .lineSpacingAdjustment,
            valueSize: spacingBytes.count,
            value: spacingBytes.baseAddress!
          ),
        ]
        return CTParagraphStyleCreate(&settings, settings.count)
      }
    }
    let attrs: [NSAttributedString.Key: Any] = [
      NSAttributedString.Key(kCTFontAttributeName as String): font,
      NSAttributedString.Key(kCTForegroundColorAttributeName as String): color,
      NSAttributedString.Key(kCTParagraphStyleAttributeName as String): paragraph,
    ]
    let attributed = NSAttributedString(string: content, attributes: attrs)
    let setter = CTFramesetterCreateWithAttributedString(attributed)
    let textPath = CGPath(rect: cgRect, transform: nil)
    let ctFrame = CTFramesetterCreateFrame(setter, CFRange(location: 0, length: attributed.length), textPath, nil)
    ctx.textMatrix = .identity
    CTFrameDraw(ctFrame, ctx)
  }

  ctx.restoreGState()
}

func writePNG(_ image: CGImage, to url: URL) throws {
  guard let dest = CGImageDestinationCreateWithURL(url as CFURL, UTType.png.identifier as CFString, 1, nil) else {
    throw NSError(domain: "render-promo", code: 1, userInfo: [NSLocalizedDescriptionKey: "Cannot create PNG destination \(url.path)"])
  }
  CGImageDestinationAddImage(dest, image, nil)
  if !CGImageDestinationFinalize(dest) {
    throw NSError(domain: "render-promo", code: 2, userInfo: [NSLocalizedDescriptionKey: "Failed to finalize PNG \(url.path)"])
  }
}

func run() throws {
  let args = Array(CommandLine.arguments.dropFirst())
  guard args.count >= 2 else {
    fputs("Usage: render-promo <project.json> <out_frames_dir> [--frames 45,210,...]\n", stderr)
    exit(1)
  }

  let projectURL = URL(fileURLWithPath: args[0])
  let outDir = URL(fileURLWithPath: args[1], isDirectory: true)
  try FileManager.default.createDirectory(at: outDir, withIntermediateDirectories: true)

  var explicitFramesRaw: String?
  var idx = 2
  while idx < args.count {
    if args[idx] == "--frames", idx + 1 < args.count {
      explicitFramesRaw = args[idx + 1]
      idx += 2
    } else {
      idx += 1
    }
  }

  let data = try Data(contentsOf: projectURL)
  guard let root = try JSONSerialization.jsonObject(with: data) as? [String: Any],
    let sizeArr = root["size"] as? [NSNumber], sizeArr.count == 2,
    let mediaDict = root["media"] as? [String: Any],
    let clipsArr = root["clips"] as? [[String: Any]]
  else {
    throw NSError(domain: "render-promo", code: 3, userInfo: [NSLocalizedDescriptionKey: "Invalid project JSON schema"])
  }

  let width = sizeArr[0].intValue
  let height = sizeArr[1].intValue
  let baseDir = projectURL.deletingLastPathComponent()

  var mediaMap: [String: MediaItem] = [:]
  for (key, value) in mediaDict {
    if let pathStr = value as? String {
      let imgURL = URL(fileURLWithPath: pathStr, relativeTo: baseDir).standardizedFileURL
      guard let img = loadCGImage(at: imgURL) else {
        throw NSError(domain: "render-promo", code: 4, userInfo: [NSLocalizedDescriptionKey: "Missing image \(imgURL.path)"])
      }
      mediaMap[key] = .image(img)
    } else if let spec = value as? [String: Any], let kind = spec["type"] as? String {
      if kind == "solid" {
        let color = parseHexColor((spec["color"] as? String) ?? "#FFFFFF")
        let radius = CGFloat((spec["radius"] as? NSNumber)?.doubleValue ?? 0)
        mediaMap[key] = .solid(color: color, radius: radius)
      } else if kind == "text" {
        let content = (spec["text"] as? String) ?? ""
        let size = CGFloat((spec["size"] as? NSNumber)?.doubleValue ?? 24)
        let color = parseHexColor((spec["color"] as? String) ?? "#141413")
        let weight = (spec["weight"] as? String) ?? "regular"
        let align = parseAlign(spec["align"] as? String)
        mediaMap[key] = .text(content: content, size: size, color: color, weight: weight, align: align)
      }
    }
  }

  var clips: [Clip] = []
  var maxFrame = 0
  for (order, raw) in clipsArr.enumerated() {
    guard let id = raw["id"] as? String,
      let src = raw["src"] as? String,
      let at = (raw["at"] as? NSNumber)?.intValue,
      let duration = (raw["duration"] as? NSNumber)?.intValue
    else {
      continue
    }
    let track = (raw["track"] as? NSNumber)?.intValue ?? 0
    let fit = (raw["fit"] as? String) ?? "contain"
    var rect: CGRect?
    if let r = raw["rect"] as? [NSNumber], r.count == 4 {
      rect = CGRect(x: r[0].doubleValue, y: r[1].doubleValue, width: r[2].doubleValue, height: r[3].doubleValue)
    }
    let trDict = raw["transform"] as? [String: Any]
    let transform = ClipTransform(
      opacity: parseAnimValue(trDict?["opacity"], defaultValue: 1.0),
      tx: parseAnimValue(trDict?["tx"], defaultValue: 0.0),
      ty: parseAnimValue(trDict?["ty"], defaultValue: 0.0),
      scaleX: parseAnimValue(trDict?["scale_x"], defaultValue: 1.0),
      scaleY: parseAnimValue(trDict?["scale_y"], defaultValue: 1.0)
    )
    clips.append(Clip(id: id, order: order, track: track, src: src, at: at, duration: duration, rect: rect, fit: fit, transform: transform))
    maxFrame = max(maxFrame, at + duration)
  }
  clips.sort { ($0.track, $0.order) < ($1.track, $1.order) }

  let frameList = explicitFramesRaw.map { parseFramesArg($0, totalFrames: maxFrame) } ?? Array(0..<maxFrame)
  let colorSpace = CGColorSpace(name: CGColorSpace.sRGB)!
  let bitmapInfo = CGImageAlphaInfo.premultipliedLast.rawValue

  let lock = NSLock()
  var firstError: Error?

  DispatchQueue.concurrentPerform(iterations: frameList.count) { i in
    let frame = frameList[i]
    guard let ctx = CGContext(
      data: nil,
      width: width,
      height: height,
      bitsPerComponent: 8,
      bytesPerRow: width * 4,
      space: colorSpace,
      bitmapInfo: bitmapInfo
    ) else {
      return
    }

    let canvasH = CGFloat(height)
    ctx.setFillColor(parseHexColor("#FAF9F6"))
    ctx.fill(CGRect(x: 0, y: 0, width: width, height: height))

    for clip in clips where frame >= clip.at && frame < clip.at + clip.duration {
      if let item = mediaMap[clip.src] {
        drawClip(clip, media: item, ctx: ctx, canvasH: canvasH, frame: frame)
      }
    }

    guard let image = ctx.makeImage() else { return }
    let fileURL = outDir.appendingPathComponent(String(format: "f%04d.png", frame))
    do {
      try writePNG(image, to: fileURL)
    } catch {
      lock.lock()
      if firstError == nil { firstError = error }
      lock.unlock()
    }
  }

  if let error = firstError {
    throw error
  }
  print("Rendered \(frameList.count) frames to \(outDir.path)")
}

do {
  try run()
} catch {
  fputs("Error: \(error.localizedDescription)\n", stderr)
  exit(1)
}
