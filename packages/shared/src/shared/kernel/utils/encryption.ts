// @escrow-pigeon/shared - Encryption Utility
// AES-256-GCM encryption for sensitive data at rest

import { createCipheriv, createDecipheriv, randomBytes, scrypt } from 'crypto';
import { promisify } from 'util';

const scryptAsync = promisify(scrypt);

export class Encryption {
  private readonly algorithm = 'aes-256-gcm';
  private readonly keyLength = 32;
  private readonly ivLength = 12;
  private readonly saltLength = 16;
  private readonly tagLength = 16;

  private async deriveKey(password: string, salt: Buffer): Promise<Buffer> {
    return scryptAsync(password, salt, this.keyLength) as Promise<Buffer>;
  }

  async encrypt(plaintext: string, password: string): Promise<string> {
    const salt = randomBytes(this.saltLength);
    const iv = randomBytes(this.ivLength);
    const key = await this.deriveKey(password, salt);

    const cipher = createCipheriv(this.algorithm, key, iv);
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

  async decrypt(ciphertext: string, password: string): Promise<string> {
    const [saltB64, ivB64, tagB64, ciphertextB64] = ciphertext.split(':');
    if (!saltB64 || !ivB64 || !tagB64 || !ciphertextB64) {
      throw new Error('Invalid ciphertext format');
    }

    const salt = Buffer.from(saltB64, 'base64');
    const iv = Buffer.from(ivB64, 'base64');
    const tag = Buffer.from(tagB64, 'base64');
    const encrypted = Buffer.from(ciphertextB64, 'base64');

    const key = await this.deriveKey(password, salt);
    const decipher = createDecipheriv(this.algorithm, key, iv, { authTagLength: this.tagLength });
    decipher.setAuthTag(tag);

    const plaintext = Buffer.concat([decipher.update(encrypted), decipher.final()]);
    return plaintext.toString('utf8');
  }
}

export const encryption = new Encryption();