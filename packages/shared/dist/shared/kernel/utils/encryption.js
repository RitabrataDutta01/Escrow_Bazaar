"use strict";
// @escrow-pigeon/shared - Encryption Utility
// AES-256-GCM encryption for sensitive data at rest
Object.defineProperty(exports, "__esModule", { value: true });
exports.encryption = exports.Encryption = void 0;
const crypto_1 = require("crypto");
const util_1 = require("util");
const scryptAsync = (0, util_1.promisify)(crypto_1.scrypt);
class Encryption {
    algorithm = 'aes-256-gcm';
    keyLength = 32;
    ivLength = 12;
    saltLength = 16;
    tagLength = 16;
    async deriveKey(password, salt) {
        return scryptAsync(password, salt, this.keyLength);
    }
    async encrypt(plaintext, password) {
        const salt = (0, crypto_1.randomBytes)(this.saltLength);
        const iv = (0, crypto_1.randomBytes)(this.ivLength);
        const key = await this.deriveKey(password, salt);
        const cipher = (0, crypto_1.createCipheriv)(this.algorithm, key, iv);
        const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
        const tag = cipher.getAuthTag();
        // Format: salt:iv:tag:ciphertext (all base64)
        return [
            salt.toString('base64'),
            iv.toString('base64'),
            tag.toString('base64'),
            ciphertext.toString('base64')
        ].join(':');
    }
    async decrypt(ciphertext, password) {
        const [saltB64, ivB64, tagB64, ciphertextB64] = ciphertext.split(':');
        if (!saltB64 || !ivB64 || !tagB64 || !ciphertextB64) {
            throw new Error('Invalid ciphertext format');
        }
        const salt = Buffer.from(saltB64, 'base64');
        const iv = Buffer.from(ivB64, 'base64');
        const tag = Buffer.from(tagB64, 'base64');
        const encrypted = Buffer.from(ciphertextB64, 'base64');
        const key = await this.deriveKey(password, salt);
        const decipher = (0, crypto_1.createDecipheriv)(this.algorithm, key, iv, { authTagLength: this.tagLength });
        decipher.setAuthTag(tag);
        const plaintext = Buffer.concat([decipher.update(encrypted), decipher.final()]);
        return plaintext.toString('utf8');
    }
}
exports.Encryption = Encryption;
exports.encryption = new Encryption();
//# sourceMappingURL=encryption.js.map