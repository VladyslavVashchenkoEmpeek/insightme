import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as CryptoJS from 'crypto-js';

@Injectable()
export class EncryptionService {
  private readonly encryptionKey: string;

  constructor(private configService: ConfigService) {
    this.encryptionKey = this.configService.get<string>('ENCRYPTION_KEY') || '';

    if (!this.encryptionKey || this.encryptionKey.length < 32) {
      throw new Error(
        'ENCRYPTION_KEY must be at least 32 characters. Please set it in your .env file.',
      );
    }
  }

  /**
   * Encrypts a string using AES encryption
   * @param text - The plain text to encrypt
   * @returns Encrypted string
   */
  encrypt(text: string): string {
    if (!text) {
      return text;
    }
    return CryptoJS.AES.encrypt(text, this.encryptionKey).toString();
  }

  /**
   * Decrypts an AES encrypted string
   * @param encryptedText - The encrypted text
   * @returns Decrypted plain text
   */
  decrypt(encryptedText: string): string {
    if (!encryptedText) {
      return encryptedText;
    }
    const bytes = CryptoJS.AES.decrypt(encryptedText, this.encryptionKey);
    return bytes.toString(CryptoJS.enc.Utf8);
  }
}
