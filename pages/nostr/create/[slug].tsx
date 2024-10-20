import { NOSTR_CREATE_KV_API_ROUTE } from "const";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { GetServerSideProps } from "next";
import { useRouter } from "next/router";
import { generatePrivateKey, getPublicKey } from "nostr-tools";
import OtpInput from 'react-otp-input';
import { useState } from "react";



export const getServerSideProps: GetServerSideProps = async (context: any) => {
    //console.log('in account slug ' + JSON.stringify(context.query))
    const { slug } = context.params as { slug: string };
    // let redirectTo = ''
    // if ( context.query.redirectTo ) {
    //   redirectTo = context.query.redirectTo as string
    //   console.log('in redirect redirectTo ' + redirectTo)
    // }
    let multisigAddress = slug
    return { props: { multisigAddress } };
}


export default withZkLoginSessionRequired( ({session, multisigAddress} : {session: any, multisigAddress: string}) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const [privateKey, setPrivateKey] = useState<string | null>(null);
    const [publicKey, setPublicKey] = useState<string | null>(null);
    const [recovery, setRecovery] = useState<boolean>(false);
    const [decrypt, setDecrypt] = useState<boolean>(false);
    const [otp, setOtp] = useState('');
    const [doubleOtp, setDoubleOtp] = useState('');
    const [decryptOtp, setDecryptOtp] = useState('');
    const [encryptedPrivateKey, setEncryptedPrivateKey] = useState<string | null>(null);
    const [iv, setIv] = useState<string | null>(null);
    const [decryptedPrivateKey, setDecryptedPrivateKey] = useState<string | null>(null);
    const router = useRouter();

    
    const createNostrKV = async ( nostr: any, multisigAddress: string ) => {
        const result = await fetch(`${NOSTR_CREATE_KV_API_ROUTE}`, {
            method: "POST",
            body: JSON.stringify({ nostr, multisigAddress }),
            headers: {
              "Content-Type": "application/json",
            },
          });
          const data = await result.json();
          console.log('data', JSON.stringify(data))
    }

    const encypt = async () => {
        if (Number(doubleOtp) !== Number(otp)) {
            alert("Double OTP does not match");
            return;
        }
        if (privateKey && otp) {
            if (otp.length !== 6) {
                alert("Please enter a 6-digit recovery PIN.");
                return;
            }
            // const key = Buffer.from(
            //     otp.padEnd(32, '0')
            //   ).toString('base64');
            const key =  new TextEncoder().encode(otp.padEnd(32, '0'))
            const keyString = Buffer.from(key).toString('base64');
            try {
                const {ciphertext, iv} = await encryptSymmetric(privateKey, keyString);
                setEncryptedPrivateKey(ciphertext);
                setIv(iv);
            } catch (error) {
                console.error("Encryption failed:", error);
                alert("Encryption failed. Please try again.");
            }
        } else {
            alert("Please generate a private key and enter a 6-digit recovery PIN first.");
        }
        setRecovery(false);
        //setOtp('');
      }
    
      const encryptSymmetric = async (plaintext: string, key: string) => {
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
    
    return (
        <div>
            <h1>Nostr</h1>
        <button onClick={() => {
            const privateKey = generatePrivateKey();
            const publicKey = getPublicKey(privateKey);
            setPrivateKey(privateKey);
            setPublicKey(publicKey);
        }}>Generate</button>
        <div>
            <h3>Private Key: {privateKey}</h3>
            <h3>Public Key: {publicKey}</h3>
        </div>
        <button onClick={() => {
            setRecovery(true)
        }}>Add Recovery PIN</button>
        {recovery && (
            <div>
                <h3>Recovery PIN: </h3>
                <OtpInput
                    value={otp}
                    onChange={(otp) => setOtp(otp)}
                    numInputs={6}
                    renderSeparator={<span>-</span>}
                    renderInput={(props) => <input {...props} />}
                />
                <OtpInput
                    value={doubleOtp}
                    onChange={(otp) => setDoubleOtp(otp)}
                    numInputs={6}
                    renderSeparator={<span>-</span>}
                    renderInput={(props) => <input {...props} />}
                />
                <button onClick={encypt}>Encrypt</button>
            </div>
        )}
        <div>
            <h3>Encrypted Private Key: {encryptedPrivateKey}</h3>
        </div>
        <div>
            <button onClick={() => {
                createNostrKV({priv: encryptedPrivateKey, pub: publicKey, iv: iv}, multisigAddress)
                router.push(`/profile`)
            }}>Next</button>
        </div>
        </div>
    )
})

