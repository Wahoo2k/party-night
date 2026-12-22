package com.toolshedapps.couchcommotion;

import android.app.Activity;
import java.util.function.Consumer;

/** Amazon devices have no Google services, so this build leaves Google's scanner out: people type the four letters. */
final class Scanner {
    private Scanner() { }

    static void scan(Activity a, Consumer<String> found, Runnable unavailable) { unavailable.run(); }
}
