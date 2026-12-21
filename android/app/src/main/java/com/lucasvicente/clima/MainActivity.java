package com.lucasvicente.clima;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.*;
import android.widget.*;

public final class MainActivity extends Activity {
    private static final String HOME = "https://clima.lucasvicente.chatgpt.site/";
    private WebView web;
    private LinearLayout error;
    private ProgressBar progress;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.rgb(16,28,44));
        if (android.os.Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((v,insets) -> {
                android.graphics.Insets i = insets.getInsets(WindowInsets.Type.systemBars()
                    | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(i.left,i.top,i.right,i.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        web = new WebView(this);
        root.addView(web,new FrameLayout.LayoutParams(-1,-1));
        web.setBackgroundColor(Color.rgb(16,28,44));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        progress = new ProgressBar(this);
        root.addView(progress,new FrameLayout.LayoutParams(-2,-2,Gravity.CENTER));
        error = new LinearLayout(this);
        error.setOrientation(LinearLayout.VERTICAL);
        error.setGravity(Gravity.CENTER);
        error.setBackgroundColor(Color.rgb(16,28,44));
        TextView message = new TextView(this);
        message.setText("No se pudo cargar el pronóstico.\nComprobá tu conexión a Internet.");
        message.setGravity(Gravity.CENTER);
        message.setTextSize(17);
        message.setPadding(32,32,32,40);
        error.addView(message);
        Button retry = new Button(this);
        retry.setText("Reintentar");
        retry.setOnClickListener(v -> open());
        error.addView(retry);
        root.addView(error,new FrameLayout.LayoutParams(-1,-1));
        setContentView(root);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest r) {
                Uri u = r.getUrl();
                if (!"https".equalsIgnoreCase(u.getScheme())) return true;
                if (Uri.parse(HOME).getHost().equalsIgnoreCase(u.getHost())
                        && (u.getPort()==-1 || u.getPort()==443)) return false;
                if (r.isForMainFrame() && r.hasGesture()) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW,u)); }
                    catch (android.content.ActivityNotFoundException e) {
                        Toast.makeText(MainActivity.this,"No se encontró un navegador.",Toast.LENGTH_SHORT).show();
                    }
                }
                return true;
            }
            @Override public void onPageFinished(WebView v,String url) {
                progress.setVisibility(View.GONE);
            }
            @Override public void onReceivedError(WebView v,WebResourceRequest r,WebResourceError e) {
                if(r.isForMainFrame()) failed();
            }
            @Override public void onReceivedHttpError(WebView v,WebResourceRequest r,WebResourceResponse e) {
                if(r.isForMainFrame()) failed();
            }
        });
        open();
    }
    private void open() {
        error.setVisibility(View.GONE);
        progress.setVisibility(View.VISIBLE);
        web.loadUrl(HOME);
    }
    private void failed() {
        progress.setVisibility(View.GONE);
        error.setVisibility(View.VISIBLE);
    }
    @Override protected void onPause(){web.onPause();super.onPause();}
    @Override protected void onResume(){super.onResume();web.onResume();}
    @Override protected void onDestroy(){
        ((FrameLayout)web.getParent()).removeView(web);
        web.destroy();
        super.onDestroy();
    }
}
