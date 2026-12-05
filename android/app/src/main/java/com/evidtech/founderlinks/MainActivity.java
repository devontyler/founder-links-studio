package com.evidtech.founderlinks;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowInsets;
import android.webkit.JsPromptResult;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import android.window.OnBackInvokedDispatcher;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import org.json.JSONException;
import org.json.JSONObject;

public final class MainActivity extends Activity {
    private static final String HOME = "https://studio.invalid/index.html";
    private static final String PRIVACY = "https://studio.invalid/privacy.html";
    private static final String SAVE_PROMPT = "founder-links-save";
    private static final int OPEN = 10;
    private static final int SAVE = 11;
    private WebView web;
    private ValueCallback<Uri[]> importResult;
    private String pendingContent;
    private String pendingType;
    private String pendingSharedURL;
    private boolean editorReady;
    private ProfilePackBilling billing;

    @Override
    public void onCreate(Bundle state) {
        super.onCreate(state);
        if (state != null) {
            pendingSharedURL = state.getString("sharedURL");
        }
        readShare(getIntent());
        web = new WebView(this);
        billing = new ProfilePackBilling(this, value -> {
            if (editorReady) web.evaluateJavascript("window.receiveBillingState && window.receiveBillingState(" + value + ")", null);
        });
        web.setOnApplyWindowInsetsListener((view, insets) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                var padding = insets.getInsets(WindowInsets.Type.systemBars()
                    | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                view.setPadding(padding.left, padding.top, padding.right, padding.bottom);
            }
            return insets;
        });
        setContentView(web);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(true); // User-selected document from Android's picker.
        web.getSettings().setUserAgentString(web.getSettings().getUserAgentString() + " FounderLinksStudioAndroid");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if ("https".equals(uri.getScheme()) && "studio.invalid".equals(uri.getAuthority())) {
                    String file = uri.getPath();
                    if ("/index.html".equals(file)) return asset("index.html", "text/html");
                    if ("/privacy.html".equals(file)) return asset("privacy.html", "text/html");
                    if ("/studio.css".equals(file)) return asset("studio.css", "text/css");
                    if ("/core.js".equals(file)) return asset("core.js", "text/javascript");
                    if ("/app.js".equals(file)) return asset("app.js", "text/javascript");
                }
                return empty();
            }

            @Override
            public void onPageStarted(WebView view, String url, android.graphics.Bitmap icon) {
                editorReady = false;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                editorReady = isEditorURL(url);
                if (editorReady) { offerShare(); billing.emit(); billing.refresh(); }
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                String url = request.getUrl().toString();
                if (HOME.equals(url) || PRIVACY.equals(url) || url.startsWith(HOME + "#")
                        || (!request.isForMainFrame() && "about:srcdoc".equals(url))) return false;
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onJsPrompt(WebView view, String url, String message,
                    String payload, JsPromptResult result) {
                if (isEditorURL(url) && "founder-links-billing".equals(message)) {
                    if ("status".equals(payload) || "buy".equals(payload) || "restore".equals(payload)) {
                        result.confirm("opened");
                        web.post(() -> billing.action(payload));
                    } else result.cancel();
                    return true;
                }
                if (!isEditorURL(url) || !SAVE_PROMPT.equals(message)) {
                    result.cancel();
                    return true;
                }
                result.confirm(beginSave(payload) ? "opened" : "unavailable");
                return true;
            }

            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback,
                    FileChooserParams parameters) {
                if (importResult != null) importResult.onReceiveValue(null);
                importResult = callback;
                Intent picker = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                picker.addCategory(Intent.CATEGORY_OPENABLE);
                picker.setType("*/*"); // JSON can also be labeled text/plain by document providers.
                try {
                    startActivityForResult(picker, OPEN);
                } catch (ActivityNotFoundException exception) {
                    importResult = null;
                    callback.onReceiveValue(null);
                    notifyUser("The Android file picker is unavailable.");
                }
                return true;
            }
        });
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::goBack);
        }
        web.loadUrl(HOME);
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (billing != null && editorReady) billing.refresh();
    }

    @Override
    protected void onDestroy() {
        if (billing != null) billing.close();
        if (web != null) web.destroy();
        super.onDestroy();
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        readShare(intent);
        if (pendingSharedURL != null) {
            if (editorReady) offerShare();
            else web.loadUrl(HOME);
        }
    }

    private boolean isEditorURL(String url) {
        return HOME.equals(url) || (url != null && url.startsWith(HOME + "#"));
    }

    private void readShare(Intent intent) {
        if (!Intent.ACTION_SEND.equals(intent.getAction()) || !"text/plain".equals(intent.getType())) return;
        String text = intent.getStringExtra(Intent.EXTRA_TEXT);
        if (text == null || text.length() > 10_000) return;
        // Accept one complete HTTP(S) URL, or the first URL in a browser's shared text.
        var match = java.util.regex.Pattern.compile("https?://[^\\s<>\"]+", java.util.regex.Pattern.CASE_INSENSITIVE).matcher(text);
        if (match.find()) {
            String url = match.group();
            Uri uri = Uri.parse(url);
            if (uri.getHost() != null && url.length() <= 2000) pendingSharedURL = url;
        }
        intent.removeExtra(Intent.EXTRA_TEXT); // Do not re-offer on activity recreation.
    }

    private void offerShare() {
        if (pendingSharedURL == null) return;
        String script = "window.offerSharedURL && window.offerSharedURL(" + JSONObject.quote(pendingSharedURL) + ")";
        web.evaluateJavascript(script, null);
        pendingSharedURL = null;
    }

    @Override
    protected void onSaveInstanceState(Bundle state) {
        super.onSaveInstanceState(state);
        state.putString("sharedURL", pendingSharedURL);
    }

    @Override
    @SuppressLint("GestureBackNavigation") // API 33+ uses the registered OnBackInvokedCallback.
    public void onBackPressed() {
        goBack();
    }

    private void goBack() {
        if (web.canGoBack()) {
            web.goBack();
        } else {
            finish();
        }
    }

    private WebResourceResponse asset(String name, String type) {
        try {
            return new WebResourceResponse(type, "UTF-8", getAssets().open(name));
        } catch (IOException exception) {
            return empty();
        }
    }

    private WebResourceResponse empty() {
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", null,
            new ByteArrayInputStream(new byte[0]));
    }

    private boolean beginSave(String payload) {
        if (pendingContent != null || payload == null || payload.length() > 2_000_000) return false;
        try {
            JSONObject export = new JSONObject(payload);
            String name = export.getString("name");
            String mime = export.getString("type");
            if (!("my-links.html".equals(name) && "text/html".equals(mime))
                    && !("founder-links-data.json".equals(name) && "application/json".equals(mime))) return false;
            if ("text/html".equals(mime) && export.optBoolean("requiresPack", false)
                    && !billing.permitsPackExport()) return false;
            pendingContent = export.getString("content");
            pendingType = mime;
            Intent picker = new Intent(Intent.ACTION_CREATE_DOCUMENT);
            picker.addCategory(Intent.CATEGORY_OPENABLE);
            picker.setType(mime);
            picker.putExtra(Intent.EXTRA_TITLE, name);
            startActivityForResult(picker, SAVE);
            return true;
        } catch (JSONException | ActivityNotFoundException exception) {
            pendingContent = null;
            pendingType = null;
            return false;
        }
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        Uri uri = result == RESULT_OK && data != null ? data.getData() : null;
        if (request == OPEN && importResult != null) {
            ValueCallback<Uri[]> callback = importResult;
            importResult = null;
            callback.onReceiveValue(uri == null ? null : new Uri[]{uri});
        } else if (request == SAVE) {
            String content = pendingContent;
            String type = pendingType;
            pendingContent = null;
            pendingType = null;
            if (uri == null || content == null) return;
            try (OutputStream output = getContentResolver().openOutputStream(uri, "wt")) {
                if (output == null) throw new IOException("No document stream");
                output.write(content.getBytes(StandardCharsets.UTF_8));
            } catch (IOException | SecurityException exception) {
                notifyUser("Could not save this file. Try a different location.");
                return;
            }
            new AlertDialog.Builder(this).setMessage("File saved.")
                .setPositiveButton("Share", (dialog, button) -> share(uri, type))
                .setNegativeButton("Done", null).show();
        }
    }

    private void share(Uri uri, String type) {
        Intent share = new Intent(Intent.ACTION_SEND).setType(type)
            .putExtra(Intent.EXTRA_STREAM, uri).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        share.setClipData(ClipData.newRawUri("Founder Links export", uri));
        try {
            startActivity(Intent.createChooser(share, "Share your export"));
        } catch (ActivityNotFoundException exception) {
            notifyUser("No app is available to share this file.");
        }
    }

    private void notifyUser(String message) {
        Toast.makeText(this, message, Toast.LENGTH_LONG).show();
    }
}
