import { NOSTR_CREATE_KV_API_ROUTE, RECOVERY_MAIN_RETRIEVE_KV_API_ROUTE } from "const";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { GetServerSideProps } from "next";
import { useRouter } from "next/router";
import { generatePrivateKey, getPublicKey } from "nostr-tools";
import OtpInput from 'react-otp-input';
import { useEffect, useState } from "react";
import { getNostrKV } from "client/nostr";
import { fetchPost, nostr, passkey } from "client";
import { EllipsisHorizontalCircleIcon, XCircleIcon } from "@heroicons/react/24/outline";
import * as Separator  from "@radix-ui/react-separator";
import { CheckCircleIcon } from "@heroicons/react/24/outline";



export const getServerSideProps: GetServerSideProps = async (context: any) => {
    //console.log('in account slug ' + JSON.stringify(context.query))
    const { slug } = context.params as { slug: string };
    let redirectTo = ''
    if ( context.query.redirectTo ) {
      redirectTo = context.query.redirectTo as string
      console.log('in redirect redirectTo ' + redirectTo)
    }
    let newNostr = ''
    if ( context.query.newNostr ) {
        newNostr = context.query.newNostr as string
        console.log('in nostrNew ' + newNostr)
    }
    let multisigAddress = slug
    let nostrRes = await getNostrKV(multisigAddress)
    let nostr = null
    if (nostrRes) {
        nostr = nostrRes.nostr
    }
    return { props: { multisigAddress, nostr, newNostr, redirectTo } };
}


export default withZkLoginSessionRequired( ({session, multisigAddress, nostr, newNostr, redirectTo} 
    : {session: any, multisigAddress: string, nostr: any, newNostr: string, redirectTo: string}) => {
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
    const [main, setMain] = useState<any>(null);
    const router = useRouter();

    //const nostrNew: boolean = newNostr ? true : false

    useEffect(() => {
        const addNostr = async () => {
            //const storedMain = window.sessionStorage.getItem(MAIN_SUFFIX);
            const redirectURL = window.location.origin + '/nostr/create/' + multisigAddress + '?redirectTo=' + redirectTo
            if (user) {
                //let getPasskey = await fetchPost(PASSKEY_RETRIEVE_KV_API_ROUTE, {multisigAddress: multisigAddress})
                console.log('nostrNew', !nostr, newNostr)
                if (newNostr && !nostr) {
                    // await createRecoveryKV({current_address: user.wallet, recovery: newrecord})
                    const privateKey = generatePrivateKey();
                    const publicKey = getPublicKey(privateKey);
                    window.sessionStorage.setItem('keys', JSON.stringify({priv: privateKey, pub: publicKey}));
                    // setPrivateKey(privateKey);
                    // setPublicKey(publicKey);
                   // await createPasskey()
                    router.push(redirectURL, undefined, { shallow: true })
                }
                let getMain = await fetchPost(RECOVERY_MAIN_RETRIEVE_KV_API_ROUTE, {current_address: multisigAddress})
                console.log('getResult', getMain.data)
                if (getMain.data) {
                    setMain(getMain.data)
                }
                let keysString = window.sessionStorage.getItem('keys')
                if (keysString) {
                    let keys = JSON.parse(keysString as string)
                    setPrivateKey(keys.priv);
                    setPublicKey(keys.pub);
                    console.log('keys', keys)
                }
                
                router.push(redirectURL, undefined, { shallow: true })
            }
        }
        addNostr()
    }, [user, nostr])

    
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
    <div className="w-screen h-screen bg-gradient-to-b bg-yellow flex flex-col items-center justify-center px-10 pt-6">
        <div className="w-full h-auto bg-white rounded-xl">
            <div className="flex flex-col items-center justify-center">
                {/* {JSON.parse(main)} */}
                <div className="w-20 h-20 rounded-full bg-gray-200 mt-4">
                    {main ? <img src={main.picture}  className="rounded-full"/> 
                    : 
                    <img src='https://abs.twimg.com/sticky/default_profile_images/default_profile.png'  className="rounded-full"/>}
                </div>
                <div className="text-center text-violet-950 text-xl font-bold font-default mt-2">
                    {main && main.name}
                </div>
                <div className="text-center text-violet-950 text-xs font-normal font-default my-2">
                    {main && main.email}
                </div>
            </div>
            <div className="w-full px-5 mt-4">
                <Separator.Root decorative className="h-px bg-yellow border-1" /> 
            </div>
            <div className="w-full">
                <div className="text-center text-violet-950 text-3xl font-bold font-default mt-4">Welcome</div>
                <div className="text-center text-violet-950 text-base font-normal font-default mt-2">Protect Your Nostr Private Key!</div>
                <div className="text-center text-violet-950 text-xs font-normal font-default mt-2 px-2">
                To secure your Nostr activities, create a KeyGuard PIN. This PIN will encrypt your private key, used for signing off on actions like creating content and sending chats, ensuring only you have control.
                </div>
            </div>
            <div className="w-full px-5 mt-4">
                <div className=" text-violet-950 text-base font-bold font-default mt-2">Private Key</div>
                <div className=" text-violet-950 text-base font-normal font-default mt-2">{privateKey}</div>
            </div>
            <div className="w-full px-5 mt-4">
                <div className=" text-violet-950 text-base font-bold font-default mt-2">KeyGuard PIN</div>
                {/* <div className=" text-violet-950 text-base font-normal font-default mt-2">{privateKey}</div> */}
                <OtpInput
                    value={otp}
                    onChange={(otp) => setOtp(otp)}
                    numInputs={6}
                    renderSeparator={<span>-</span>}
                    renderInput={(props) => <input {...props} />}
                />
            </div>
            <div className="mt-4">
                <div className="text-center text-violet-950 text-lg font-bold font-default">Setup Progress</div>
                <div className="flex justify-between mt-2 px-2">
                    <div className="text-center text-violet-950 text-lg font-bold font-default flex justify-between items-center">
                        <div>Step 1</div>
                        <div>
                            <CheckCircleIcon className="w-10 h-10 text-violet-950"/>
                        </div>

                    </div>
                    <div className="text-center text-violet-950 text-lg font-bold font-default flex justify-between items-center">
                        <div>Step 2</div>
                        <div>
                            <CheckCircleIcon className="w-10 h-10 text-violet-950"/>
                        </div>
                    </div>
                    <div className="text-center text-violet-950 text-lg font-bold font-default flex justify-betwee items-center">
                        <div>Step 3</div>
                        <div>
                            <EllipsisHorizontalCircleIcon className="w-10 h-10 text-violet-950"/>
                        </div>
                    </div>
                </div>
            </div>
            <div className="w-full px-5 my-4">
                <div className="bg-sky py-2.5 rounded-lg flex justify-center">
                    <span className="text-white text-base text-center font-bold font-default">Proceed</span>
                </div>
            </div>

        </div>
    </div>
        // <div>
        //     <h1>Nostr</h1>
        // <button onClick={() => {
        //     const privateKey = generatePrivateKey();
        //     const publicKey = getPublicKey(privateKey);
        //     setPrivateKey(privateKey);
        //     setPublicKey(publicKey);
        // }}>Generate</button>
        // <div>
        //     <h3>Private Key: {privateKey}</h3>
        //     <h3>Public Key: {publicKey}</h3>
        // </div>
        // <button onClick={() => {
        //     setRecovery(true)
        // }}>Add Recovery PIN</button>
        // {recovery && (
        //     <div>
        //         <h3>Recovery PIN: </h3>
        //         <OtpInput
        //             value={otp}
        //             onChange={(otp) => setOtp(otp)}
        //             numInputs={6}
        //             renderSeparator={<span>-</span>}
        //             renderInput={(props) => <input {...props} />}
        //         />
        //         <OtpInput
        //             value={doubleOtp}
        //             onChange={(otp) => setDoubleOtp(otp)}
        //             numInputs={6}
        //             renderSeparator={<span>-</span>}
        //             renderInput={(props) => <input {...props} />}
        //         />
        //         <button onClick={encypt}>Encrypt</button>
        //     </div>
        // )}
        // <div>
        //     <h3>Encrypted Private Key: {encryptedPrivateKey}</h3>
        // </div>
        // <div>
        //     <button onClick={() => {
        //         createNostrKV({priv: encryptedPrivateKey, pub: publicKey, iv: iv}, multisigAddress)
        //         router.push(`/profile`)
        //     }}>Next</button>
        // </div>
        // </div>
    )
})

