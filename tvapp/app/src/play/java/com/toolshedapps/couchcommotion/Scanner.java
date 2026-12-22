package com.toolshedapps.couchcommotion;

import android.app.Activity;
import com.google.mlkit.vision.barcode.common.Barcode;
import com.google.mlkit.vision.codescanner.GmsBarcodeScannerOptions;
import com.google.mlkit.vision.codescanner.GmsBarcodeScanning;
import java.util.function.Consumer;

/** Google's own code scanner: no camera permission for us, its own screen with zoom. The Amazon build has its own Scanner. */
final class Scanner {
    private Scanner() { }

    static void scan(Activity a, Consumer<String> found, Runnable unavailable) {
        GmsBarcodeScannerOptions o = new GmsBarcodeScannerOptions.Builder()
                .setBarcodeFormats(Barcode.FORMAT_QR_CODE).enableAutoZoom().build();
        GmsBarcodeScanning.getClient(a, o).startScan()
                .addOnSuccessListener(b -> found.accept(b.getRawValue()))
                .addOnFailureListener(e -> unavailable.run());
    }
}
