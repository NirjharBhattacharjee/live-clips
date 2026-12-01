// Where is the face in a cut-out? Prints "cx height" for thumbs.js: the face centre as a fraction of the image width,
// and the cut-out height in px that makes the face the standard size. Usage: swift facepos.swift cutout.png
import Foundation
import Vision
import CoreImage

let url = URL(fileURLWithPath: CommandLine.arguments[1])
guard let image = CIImage(contentsOf: url) else { fatalError("can't read \(url.path)") }
let request = VNDetectFaceRectanglesRequest()
try VNImageRequestHandler(ciImage: image.composited(over: CIImage(color: .gray).cropped(to: image.extent))).perform([request])
guard let face = request.results?.max(by: { $0.boundingBox.height < $1.boundingBox.height }) else { print("no face found: set cx and height by eye"); exit(1) }
let b = face.boundingBox                       // normalised, origin bottom-left
let FACE_PX = 300.0                            // face-box height on a 720 px thumbnail (head fills about half the frame)
print(String(format: "%.2f %d", b.midX, max(716, Int((FACE_PX / b.height).rounded()))))   // never shorter than the frame, or the cut-out stops above the bottom edge
