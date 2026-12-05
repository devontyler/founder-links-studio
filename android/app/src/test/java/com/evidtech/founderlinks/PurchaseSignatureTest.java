package com.evidtech.founderlinks;

import static org.junit.Assert.*;
import org.junit.Test;
import java.nio.charset.StandardCharsets;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.Signature;
import java.util.Base64;

public class PurchaseSignatureTest {
    private static KeyPair key() throws Exception {
        var generator = KeyPairGenerator.getInstance("RSA");
        generator.initialize(2048);
        return generator.generateKeyPair();
    }
    private static String sign(KeyPair key, String value) throws Exception {
        var signature = Signature.getInstance("SHA1withRSA");
        signature.initSign(key.getPrivate());
        signature.update(value.getBytes(StandardCharsets.UTF_8));
        return Base64.getEncoder().encodeToString(signature.sign());
    }
    @Test public void authenticSyntheticReceiptPassesAndTamperingFails() throws Exception {
        var key = key();
        String publicKey = Base64.getEncoder().encodeToString(key.getPublic().getEncoded());
        String receipt = "{\"productId\":\"profile_pack\",\"synthetic\":true}";
        String signature = sign(key, receipt);
        assertTrue(PurchaseSignature.verify(publicKey, receipt, signature));
        assertFalse(PurchaseSignature.verify(publicKey, receipt + "modified", signature));
        assertFalse(PurchaseSignature.verify(Base64.getEncoder().encodeToString(key().getPublic().getEncoded()), receipt, signature));
    }
    @Test public void missingAndMalformedInputsNeverGrantOwnership() {
        assertFalse(PurchaseSignature.verify("", "{}", ""));
        assertFalse(PurchaseSignature.verify(null, "{}", "not-base64"));
        assertFalse(PurchaseSignature.verify("malformed", "{}", "signature"));
    }
    @Test public void offlineGraceHasABoundedExpiryAndRejectsClockRollback() {
        long verifiedAt = 1_000_000;
        long week = 7L * 24 * 60 * 60 * 1000;
        assertTrue(ProfilePackBilling.withinGrace(verifiedAt, verifiedAt));
        assertTrue(ProfilePackBilling.withinGrace(verifiedAt, verifiedAt + week));
        assertFalse(ProfilePackBilling.withinGrace(verifiedAt, verifiedAt + week + 1));
        assertFalse(ProfilePackBilling.withinGrace(verifiedAt, verifiedAt - 1));
        assertFalse(ProfilePackBilling.withinGrace(0, verifiedAt));
    }
}
