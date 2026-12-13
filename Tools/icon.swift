// Overhead ikonu: koyu gri yuvarlak kare, üstte siyah çentik. Sade.
import AppKit
let out = CommandLine.arguments[1]
func draw(_ px: Int) -> Data {
    let s = CGFloat(px)
    let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: px, pixelsHigh: px, bitsPerSample: 8,
                               samplesPerPixel: 4, hasAlpha: true, isPlanar: false,
                               colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
    // macOS ikon ızgarası: 1024 içinde 824'lük kare
    let inset = s * 100 / 1024
    let body = NSRect(x: inset, y: inset, width: s - 2 * inset, height: s - 2 * inset)
    NSColor(white: 0.17, alpha: 1).setFill()
    NSBezierPath(roundedRect: body, xRadius: body.width * 0.225, yRadius: body.width * 0.225).fill()
    // Çentik
    let nw = body.width * 0.46, nh = body.width * 0.15
    let notch = NSRect(x: body.midX - nw / 2, y: body.maxY - nh, width: nw, height: nh)
    let p = NSBezierPath()
    let r = nh * 0.55
    p.move(to: NSPoint(x: notch.minX, y: notch.maxY))
    p.line(to: NSPoint(x: notch.minX, y: notch.minY + r))
    p.appendArc(withCenter: NSPoint(x: notch.minX + r, y: notch.minY + r), radius: r, startAngle: 180, endAngle: 270)
    p.line(to: NSPoint(x: notch.maxX - r, y: notch.minY))
    p.appendArc(withCenter: NSPoint(x: notch.maxX - r, y: notch.minY + r), radius: r, startAngle: 270, endAngle: 360)
    p.line(to: NSPoint(x: notch.maxX, y: notch.maxY))
    p.close()
    NSColor.black.setFill()
    p.fill()
    // Altta küçük bir etkinlik noktası
    let d = body.width * 0.07
    NSColor(white: 1, alpha: 0.55).setFill()
    NSBezierPath(ovalIn: NSRect(x: body.midX - d / 2, y: body.minY + body.height * 0.30, width: d, height: d)).fill()
    NSGraphicsContext.restoreGraphicsState()
    return rep.representation(using: .png, properties: [:])!
}
try? FileManager.default.createDirectory(atPath: out, withIntermediateDirectories: true)
for (name, px) in [("16x16", 16), ("16x16@2x", 32), ("32x32", 32), ("32x32@2x", 64), ("128x128", 128),
                   ("128x128@2x", 256), ("256x256", 256), ("256x256@2x", 512), ("512x512", 512), ("512x512@2x", 1024)] {
    try! draw(px).write(to: URL(fileURLWithPath: "\(out)/icon_\(name).png"))
}
