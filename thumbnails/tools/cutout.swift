// Cut the foreground subject out of a photo with macOS Vision. Usage: swift cutout.swift in.jpg out.png [maxSide]
import Foundation
import Vision
import CoreImage
import AppKit

let args = CommandLine.arguments
let url = URL(fileURLWithPath: args[1])
let maxSide = args.count > 3 ? CGFloat(Double(args[3])!) : 1600
guard var image = CIImage(contentsOf: url, options: [.applyOrientationProperty: true]) else { fatalError("can't read \(args[1])") }
let scale = min(1, maxSide / max(image.extent.width, image.extent.height))
image = image.transformed(by: CGAffineTransform(scaleX: scale, y: scale))
let handler = VNImageRequestHandler(ciImage: image)
let request = VNGenerateForegroundInstanceMaskRequest()
try handler.perform([request])
guard let result = request.results?.first else { fatalError("no subject found") }
let buffer = try result.generateMaskedImage(ofInstances: result.allInstances, from: handler, croppedToInstancesExtent: false)
let out = CIImage(cvPixelBuffer: buffer)
let rep = NSBitmapImageRep(ciImage: out)
try rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: args[2]))
print("\(args[2]) \(Int(out.extent.width))x\(Int(out.extent.height)) instances: \(result.allInstances.count)")
