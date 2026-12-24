export declare class Encryption {
    private readonly algorithm;
    private readonly keyLength;
    private readonly ivLength;
    private readonly saltLength;
    private readonly tagLength;
    private deriveKey;
    encrypt(plaintext: string, password: string): Promise<string>;
    decrypt(ciphertext: string, password: string): Promise<string>;
}
export declare const encryption: Encryption;
//# sourceMappingURL=encryption.d.ts.map