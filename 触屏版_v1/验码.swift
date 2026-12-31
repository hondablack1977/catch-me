import Foundation
import CoreImage
let detector=CIDetector(ofType:CIDetectorTypeQRCode, context:nil, options:[CIDetectorAccuracy:CIDetectorAccuracyHigh])!
for link in CommandLine.arguments.dropFirst(){
 let png=Data(base64Encoded:readLine()!)!
 let qr=CIImage(data:png)!
 let white=CIImage(color:CIColor.white).cropped(to:qr.extent.insetBy(dx:-40,dy:-40))
 let features=detector.features(in:qr.composited(over:white))
 guard features.count==1, let code=features[0] as? CIQRCodeFeature,code.messageString==link else{exit(1)}
 print("PASS QR decode")
}
