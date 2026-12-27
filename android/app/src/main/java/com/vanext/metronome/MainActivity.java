package com.vanext.metronome;

import android.os.Bundle;
import android.webkit.WebSettings;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        clampWebViewTextZoom();
    }

    @Override
    public void onResume() {
        super.onResume();
        clampWebViewTextZoom();
    }

    private void clampWebViewTextZoom() {
        // Prevent Android system "Large/Senior Font" settings from double-scaling our already enlarged UI
        if (this.bridge != null) {
            WebView webView = this.bridge.getWebView();
            if (webView != null) {
                WebSettings settings = webView.getSettings();
                settings.setTextZoom(100);
            }
        }
    }
}
