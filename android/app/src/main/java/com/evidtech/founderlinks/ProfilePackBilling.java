package com.evidtech.founderlinks;

import android.app.Activity;
import android.content.SharedPreferences;
import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;
import java.util.List;
import java.util.function.Consumer;
import org.json.JSONException;
import org.json.JSONObject;

/** One Play-owned non-consumable. No app account, backend, or web entitlement. */
final class ProfilePackBilling {
    static final String PRODUCT = "profile_pack";
    private static final long OFFLINE_GRACE = 7L * 24 * 60 * 60 * 1000;
    private final Activity activity;
    private final Consumer<JSONObject> observer;
    private final SharedPreferences receipts;
    private final boolean enabled;
    private BillingClient client;
    private boolean connecting;
    private boolean owned;
    private boolean closed;
    private boolean busy;
    private int ownershipQuery;
    private String price = "";
    private String state = "checking";
    private String message = "Checking Google Play purchases…";

    ProfilePackBilling(Activity activity, Consumer<JSONObject> observer) {
        this.activity = activity;
        this.observer = observer;
        receipts = activity.getSharedPreferences("play_receipt", Activity.MODE_PRIVATE);
        enabled = BuildConfig.PROFILE_PACK_BILLING_ENABLED
            && !BuildConfig.PLAY_BILLING_PUBLIC_KEY.trim().isEmpty();
        if (!enabled) {
            state = "disabled";
            message = "Purchases are not enabled in this evaluation build.";
            return;
        }
        restoreCachedReceipt();
        client = BillingClient.newBuilder(activity)
            .setListener((result, purchases) -> onMain(() -> {
                busy = false;
                if (result.getResponseCode() == BillingClient.BillingResponseCode.OK) {
                    // Query the complete ownership set; callbacks may contain only the updated item.
                    refresh();
                } else if (result.getResponseCode() == BillingClient.BillingResponseCode.USER_CANCELED) {
                    publish("canceled", "Purchase canceled. You have not been given a new unlock.");
                } else if (result.getResponseCode() == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) {
                    refresh();
                } else {
                    publish("unavailable", "Google Play could not complete the purchase. Restore or try again.");
                }
            }))
            .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
            .enableAutoServiceReconnection()
            .build();
    }

    private void onMain(Runnable action) {
        activity.runOnUiThread(() -> { if (!closed) action.run(); });
    }

    void action(String action) {
        if (!enabled) { emit(); return; }
        if ("buy".equals(action)) buy();
        else refresh(); // status and Restore both re-query Google Play.
    }

    void refresh() {
        if (!enabled || closed) return;
        if (!client.isReady()) { connect(); return; }
        publish("checking", "Checking Google Play purchases…");
        int query = ++ownershipQuery;
        client.queryPurchasesAsync(QueryPurchasesParams.newBuilder()
            .setProductType(BillingClient.ProductType.INAPP).build(), (result, purchases) -> onMain(() -> {
                if (query != ownershipQuery) return;
                if (result.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                    // Preserve only a still-valid signed receipt during temporary network/service errors.
                    restoreCachedReceipt();
                    publish("unavailable", owned
                        ? "Offline: using your last verified unlock for up to 7 days. Restore when online."
                        : "Google Play is unavailable. Free editing and exports still work. Try Restore when online.");
                    return;
                }
                reconcile(purchases, query);
            }));
    }

    private void connect() {
        if (connecting || closed || !enabled) return;
        connecting = true;
        client.startConnection(new BillingClientStateListener() {
            @Override public void onBillingSetupFinished(BillingResult result) {
                onMain(() -> {
                    connecting = false;
                    if (result.getResponseCode() == BillingClient.BillingResponseCode.OK) refresh();
                    else {
                        restoreCachedReceipt();
                        publish("unavailable", "Google Play billing is unavailable. Free editing and exports still work.");
                    }
                });
            }
            @Override public void onBillingServiceDisconnected() {
                onMain(() -> { connecting = false; publish("unavailable", "Google Play disconnected. Try Restore when online."); });
            }
        });
    }

    private void reconcile(List<Purchase> purchases, int query) {
        Purchase purchased = null;
        boolean pending = false;
        for (Purchase purchase : purchases) {
            if (!purchase.getProducts().contains(PRODUCT)) continue;
            if (purchase.getPurchaseState() == Purchase.PurchaseState.PENDING) pending = true;
            if (purchase.getPurchaseState() == Purchase.PurchaseState.PURCHASED) purchased = purchase;
        }
        if (purchased != null) {
            Purchase candidate = purchased;
            if (!valid(candidate)) {
                clearReceipt();
                publish("error", "The purchase could not be verified. No unlock was granted. Contact the publisher.");
                return;
            }
            if (candidate.isAcknowledged()) grant(candidate);
            else client.acknowledgePurchase(AcknowledgePurchaseParams.newBuilder()
                .setPurchaseToken(candidate.getPurchaseToken()).build(), result -> onMain(() -> {
                    if (query != ownershipQuery) return;
                    if (result.getResponseCode() == BillingClient.BillingResponseCode.OK) grant(candidate);
                    else publish("error", "Purchase needs confirmation. Try Restore when online; do not buy it again.");
                }));
            return;
        }
        // A successful query without the product also handles refunded/revoked/restored ownership.
        clearReceipt();
        publish(pending ? "pending" : "not_owned", pending
            ? "Payment is pending in Google Play. The pack unlocks only after completion."
            : "Preview every layout before buying. Essential and JSON backups stay free.");
        queryOffer(false);
    }

    private boolean valid(Purchase purchase) {
        return purchase.getPurchaseState() == Purchase.PurchaseState.PURCHASED
            && purchase.getProducts().contains(PRODUCT)
            && activity.getPackageName().equals(purchase.getPackageName())
            && PurchaseSignature.verify(BuildConfig.PLAY_BILLING_PUBLIC_KEY,
                purchase.getOriginalJson(), purchase.getSignature());
    }

    private void grant(Purchase purchase) {
        owned = true;
        receipts.edit().putString("receipt", purchase.getOriginalJson())
            .putString("signature", purchase.getSignature())
            .putLong("verified_at", System.currentTimeMillis()).apply();
        publish("owned", "Profile Pack restored and unlocked for this Google Play account.");
    }

    private void clearReceipt() { owned = false; receipts.edit().clear().apply(); }

    static boolean withinGrace(long verifiedAt, long now) {
        return verifiedAt > 0 && now >= verifiedAt && now - verifiedAt <= OFFLINE_GRACE;
    }

    private void restoreCachedReceipt() {
        owned = false;
        long then = receipts.getLong("verified_at", 0), now = System.currentTimeMillis();
        if (!withinGrace(then, now)) return;
        try {
            Purchase purchase = new Purchase(receipts.getString("receipt", ""), receipts.getString("signature", ""));
            owned = valid(purchase);
        } catch (JSONException ignored) { /* No JSON backup or unsigned flag grants ownership. */ }
    }

    private void buy() {
        if (busy) return;
        if (owned) { publish("owned", "Profile Pack is already unlocked. You do not need to buy it again."); return; }
        if ("pending".equals(state)) { publish("pending", "Your payment is pending. Do not purchase again; use Restore after completion."); return; }
        if (!client.isReady()) { connect(); return; }
        queryOffer(true); // Always use fresh ProductDetails; never cache an offer token.
    }

    private void queryOffer(boolean launch) {
        if (busy || !client.isReady()) return;
        busy = true;
        client.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(List.of(
            QueryProductDetailsParams.Product.newBuilder().setProductId(PRODUCT)
                .setProductType(BillingClient.ProductType.INAPP).build())).build(), (result, details) -> onMain(() -> {
                    busy = false;
                    if (result.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                        price = "";
                        publish("unavailable", "The Play price is unavailable. Try Restore or try again later.");
                        return;
                    }
                    for (ProductDetails product : details.getProductDetailsList()) {
                        if (!PRODUCT.equals(product.getProductId())) continue;
                        var offers = product.getOneTimePurchaseOfferDetailsList();
                        if (offers == null) continue;
                        for (var offer : offers) {
                            // Console must have one permanent purchase option named 'buy', no rentals/preorders.
                            if (!"buy".equals(offer.getPurchaseOptionId()) || offer.getRentalDetails() != null
                                || offer.getPreorderDetails() != null
                                || (offer.getOfferId() != null && !offer.getOfferId().isEmpty())) continue;
                            price = offer.getFormattedPrice();
                            if (!launch) { emit(); return; }
                            busy = true;
                            var response = client.launchBillingFlow(activity, BillingFlowParams.newBuilder()
                                .setProductDetailsParamsList(List.of(BillingFlowParams.ProductDetailsParams.newBuilder()
                                    .setProductDetails(product).setOfferToken(offer.getOfferToken()).build())).build());
                            if (response.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                                busy = false;
                                if (response.getResponseCode() == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) refresh();
                                else publish("unavailable", "Could not open Google Play checkout. No new unlock was granted.");
                            } else publish("checking", "Complete or cancel the purchase in Google Play.");
                            return;
                        }
                    }
                    price = "";
                    publish("unavailable", "Profile Pack is not available for this Play account or region yet.");
                }));
    }

    private void publish(String value, String text) { state = value; message = text; emit(); }

    void emit() {
        JSONObject value = new JSONObject();
        try {
            value.put("active", enabled).put("owned", owned).put("state", state)
                .put("price", price).put("message", message);
            observer.accept(value); // Product/state only. Never expose a receipt, token or account to the web draft.
        } catch (JSONException ignored) { /* Values are finite strings and booleans. */ }
    }

    boolean permitsPackExport() {
        if (!enabled) return true;
        restoreCachedReceipt(); // Enforce grace expiry even if the editor has stayed open for days.
        if (!owned) publish("unavailable", "Restore your Profile Pack when online, or use free Essential HTML. Your draft is preserved.");
        return owned;
    }

    void close() { closed = true; if (client != null) client.endConnection(); }
}
