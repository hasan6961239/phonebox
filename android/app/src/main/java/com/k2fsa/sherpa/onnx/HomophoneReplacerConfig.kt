// From sherpa-onnx v1.13.8 (https://github.com/k2-fsa/sherpa-onnx, Apache License 2.0), sherpa-onnx/kotlin-api/HomophoneReplacerConfig.kt,
// unchanged: the native library reads these classes by name. Used by the plan-v2 wake word (WakeWordService).
package com.k2fsa.sherpa.onnx

data class HomophoneReplacerConfig(
    var dictDir: String = "", // unused
    var lexicon: String = "",
    var ruleFsts: String = "",
)
