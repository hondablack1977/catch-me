import Foundation
import CoreImage
import AppKit
let context=CIContext(options: [.useSoftwareRenderer:true])
for text in CommandLine.arguments.dropFirst() {
 let qr=CIFilter(name:"CIQRCodeGenerator",parameters:["inputMessage":Data(text.utf8),"inputCorrectionLevel":"M"])!
 let image=qr.outputImage!.transformed(by:CGAffineTransform(scaleX:9,y:9))
 let cg=context.createCGImage(image,from:image.extent)!
 let png=NSBitmapImageRep(cgImage:cg).representation(using:.png,properties:[:])!
 print(png.base64EncodedString())
}
