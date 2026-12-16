// From sherpa-onnx v1.13.8 (https://github.com/k2-fsa/sherpa-onnx, Apache License 2.0), sherpa-onnx/kotlin-api/FeatureConfig.kt,
// unchanged: the native library reads these classes by name. Used by the plan-v2 wake word (WakeWordService).
package com.k2fsa.sherpa.onnx

data class FeatureConfig(
    var sampleRate: Int = 16000,
    var featureDim: Int = 80,
    var dither: Float = 0.0f
)

fun getFeatureConfig(sampleRate: Int, featureDim: Int): FeatureConfig {
    return FeatureConfig(sampleRate = sampleRate, featureDim = featureDim)
}
