import {HDKey} from '@scure/bip32';
import * as secp256k1 from '@noble/secp256k1';
import { nanoid } from 'nanoid';

export const privateKeyFromSeed = (seed: string) => {
    const root = HDKey.fromMasterSeed(Buffer.from(seed, 'hex'));
    const privateKey = root.derive("m/44'/1237'/0'/0/0").privateKey;
    if (!privateKey) {
        throw new Error('could not derive private key')
    }
    return secp256k1.utils.bytesToHex(privateKey);
}


export const sha256 = async (text: string) => {
    const textAsBuffer = new TextEncoder().encode(text);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', textAsBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export const isSha256 = (s: string) => /^[a-f0-9]{64}$/gi.test(s);

export const generateUniqueKey = (length: number): string => {
    return nanoid(length); // Generate a unique ID with the specified length
};

export const decryptSymmetric = async (ciphertext: string, iv: string, key: string) => {
    // prepare the secret key
    const secretKey = await crypto.subtle.importKey(
        'raw',
        Buffer.from(key, 'base64'), 
        {
        name: 'AES-GCM',
        length: 256
    }, true, ['encrypt', 'decrypt']);
  
    // decrypt the encrypted text "ciphertext" with the secret key and IV
    const cleartext = await crypto.subtle.decrypt({
        name: 'AES-GCM',
        iv: Buffer.from(iv, 'base64'),
    }, secretKey, Buffer.from(ciphertext, 'base64'));
  
    // decode the text and return it
    return new TextDecoder().decode(cleartext);
}

export const encryptSymmetric = async (plaintext: string, key: string) => {
    // create a random 96-bit initialization vector (IV)
    const iv = crypto.getRandomValues(new Uint8Array(12));
  
    // encode the text you want to encrypt
    const encodedPlaintext = new TextEncoder().encode(plaintext);
  
    // prepare the secret key for encryption
    const secretKey = await crypto.subtle.importKey('raw', Buffer.from(key, 'base64'), {
        name: 'AES-GCM',
        length: 256
    }, true, ['encrypt', 'decrypt']);
  
    // encrypt the text with the secret key
    const ciphertext = await crypto.subtle.encrypt({
        name: 'AES-GCM',
        iv
    }, secretKey, encodedPlaintext);
    
    // return the encrypted text "ciphertext" and the IV
    // encoded in base64
    return ({
        ciphertext: Buffer.from(ciphertext).toString('base64'),
        iv: Buffer.from(iv).toString('base64')
    });
}
