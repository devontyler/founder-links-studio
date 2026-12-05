package com.evidtech.founderlinks;

import java.nio.charset.StandardCharsets;
import java.security.KeyFactory;
import java.security.Signature;
import java.security.spec.X509EncodedKeySpec;
import java.util.Base64;

/** Local receipt validation, not a replacement for server-side revocation checks. */
final class PurchaseSignature {
    private PurchaseSignature() {}

    static boolean verify(String publicKey, String receipt, String signedReceipt) {
        if (publicKey == null || publicKey.trim().isEmpty() || receipt == null || receipt.isEmpty()
                || signedReceipt == null || signedReceipt.isEmpty()) return false;
        try {
            var key = KeyFactory.getInstance("RSA").generatePublic(
                new X509EncodedKeySpec(Base64.getDecoder().decode(publicKey)));
            var verifier = Signature.getInstance("SHA1withRSA"); // Play's signed purchase format.
            verifier.initVerify(key);
            verifier.update(receipt.getBytes(StandardCharsets.UTF_8));
            return verifier.verify(Base64.getDecoder().decode(signedReceipt));
        } catch (java.security.GeneralSecurityException | IllegalArgumentException exception) {
            return false;
        }
    }
}
