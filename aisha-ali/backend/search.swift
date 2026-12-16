import Foundation
import Vision
func vector(_ data: Data) throws -> VNFeaturePrintObservation {
    let request = VNGenerateImageFeaturePrintRequest()
    request.imageCropAndScaleOption = .scaleFit
    let handler = VNImageRequestHandler(data: data)
    try handler.perform([request])
    guard let observation = request.results?.first as? VNFeaturePrintObservation else {throw CocoaError(.fileReadCorruptFile)}
    return observation
}
do {
    let query = try vector(FileHandle.standardInput.readDataToEndOfFile())
    var results = [String:Float]()
    for path in CommandLine.arguments.dropFirst() {
        let url = URL(fileURLWithPath:path)
        let item = try vector(Data(contentsOf:url))
        var distance:Float = 0
        try query.computeDistance(&distance, to:item)
        results[url.deletingPathExtension().lastPathComponent] = distance
    }
    FileHandle.standardOutput.write(try JSONEncoder().encode(results))
} catch { exit(1) }
