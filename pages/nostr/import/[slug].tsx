import { keysAtom} from "atoms";
import { NOSTR_CREATE_KV_API_ROUTE, PROFILE_EDIT_ROUTE } from "const";
import useTranslation from "hooks/use-translation";
import { useAtom } from "jotai";
// import { sdk } from "lib/sdk.client";
// import { removeCKB, removeKeys, removeNostr, removeNostrCKB } from "local-storage";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getPublicKey, nip19 } from "nostr-tools";
// import { CKBSigner } from "providers/ckb";
// import { NostrSigner } from "providers/nostr";
import React, { useState } from "react";
import { Drawer } from "vaul";
import OtpInput from 'react-otp-input';
import { GetServerSideProps } from "next";
import { getNostrKV } from "client/nostr";
import { withZkLoginSessionRequired } from "lib/zklogin/client";

export const getServerSideProps: GetServerSideProps = async (context: any) => {
    //console.log('in account slug ' + JSON.stringify(context.query))
    const { slug } = context.params as { slug: string };
    let redirectTo = ''
    if ( context.query.redirectTo ) {
      redirectTo = context.query.redirectTo as string
      console.log('in redirect redirectTo ' + redirectTo)
    }

    let multisigAddress = slug
    return { props: { multisigAddress, redirectTo } };
}

export default withZkLoginSessionRequired( ({session, multisigAddress, redirectTo} 
    : {session: any, multisigAddress: string, redirectTo: string}) => {
    const [t] = useTranslation();
    const [userKey, setUserKey] = useState('');
    const [isInvalid, setIsInvalid] = useState(false);
    const [firstOptOpen, setFirstOptOpen] = useState(false);
    const [secondOptOpen, setSecondOptOpen] = useState(false);
    const [keys, setKeys] = useAtom(keysAtom);
    const [otp, setOtp] = useState('');
    const [doubleOtp, setDoubleOtp] = useState('');
    const [encryptedPrivateKey, setEncryptedPrivateKey] = useState<string | null>(null);
    const [iv, setIv] = useState<string | null>(null);
    const [publicKey, setPublicKey] = useState<string | null>(null);
    const [privateKey, setPrivateKey] = useState<string | null>(null);
    // const [nostr, setNostr] = useAtom(nostrAtom)
    // const [ckb, setCKB] = useAtom(ckbAtom)
    const router = useRouter()


    const handleUserKeyChange = (e: any) => {
        e.preventDefault()
        setIsInvalid(false);
        setUserKey(e.target.value);
        // if (!userKey.startsWith('nsec') && userKey === '') {
        //     setIsInvalid(true)
        // }
    }

    const handleSubmit = () => {
        if (!userKey.startsWith('nsec')) {
            setIsInvalid(true)
            return
        }

        let dec: any;
        try {
            dec = nip19.decode(userKey);
        } catch (e) {
            setIsInvalid(true);
            return;
        }

        const key = dec.data as string;
        setPrivateKey(key);
        if (dec.type === 'nsec') {
            setFirstOptOpen(true);
            //loginPriv(key);
        } else {
            setIsInvalid(true);
        }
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
        await createNostr();
        setSecondOptOpen(false);
        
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

    const createNostr = async () => {
        if (!encryptedPrivateKey || !publicKey || !iv) {
            alert("Please encrypt your private key first.");
            return;
        }
        if (!otp || otp.length !== 6) {
            alert("Please enter a 6-digit recovery PIN.");
            return;
        }
        if (!doubleOtp || doubleOtp.length !== 6) {
            alert("Please re-enter your 6-digit recovery PIN.");
            return;
        }
        await createNostrKV(multisigAddress, {priv: encryptedPrivateKey, pub: publicKey, iv: iv})
        router.push(`/confirm?redirectTo=${redirectTo}`)
        
    }

    
    const createNostrKV = async ( multisigAddress: string, nostr: any ) => {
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

    // const loginPriv = async (priv: string) => {
    //     await removeKeys()
    //     await removeNostr()
    //     await removeCKB()
    //     await removeNostrCKB()
    //     const pub = getPublicKey(priv);

    //     setKeys({priv: priv, pub: pub})

    //     const ckbAddress = sdk.lock.encodeToCKBAddress("0x" + pub);

	// 	let ckb: CKBSigner = {
	// 		ckbAddress,
    //         mode: "priv"
	// 	}
	// 	setCKB(ckb)
    //     router.push('/profile')
    // }

    return (
    <div className="w-screen h-screen bg-yellow flex flex-col items-center justify-center">
        <img src="/images/swall.png" width={119} height={76}/>
        <div className="w-[358px] h-fit p-6 bg-white rounded-xl flex-col justify-start items-start gap-6 inline-flex">
            <div className="self-stretch h-[62px] flex-col justify-center items-center gap-3 flex">
                <div className="text-purpple text-2xl font-black font-default">Import Nostr Account</div>
                <div className="self-stretch justify-center items-center gap-1.5 inline-flex">
                    <div className="AlreadyHaveAnAccount text-zinc-500 text-xs font-normal font-default">New User?</div>
                    <Link href='/auth' className="text-xs text-sky font-normal font-default">Signup</Link>
                </div>
            </div>
            <div className="h-16 flex-col justify-start items-start gap-0.5 inline-flex w-full">
                <div className="h-5 rounded-full justify-center items-center gap-2.5 inline-flex">
                    <div className="text-zinc-500 text-xs font-normal font-default">Please enter your Nostr Private Key to continue.</div>
                </div>
                <input value={userKey} onChange={handleUserKeyChange} className="self-stretch h-11 px-3.5 py-7 bg-white shadow border border-sky justify-start items-center gap-2.5 rounded-xl inline-flex mt-2" placeholder='Enter nsec'>
                </input>
                <div className="flex w-full justify-center mt-2">
                    {isInvalid && <div className="text-red-600 text-xs font-default font-light">invalid private key</div>}
                </div>
            </div>
                
            {/* <div className='flex justify-between w-full mt-5'>
                <div onClick={handleSubmit} className="w-fit h-12 px-10 py-2.5 bg-sky rounded-lg justify-center items-center gap-2.5 inline-flex">
                    <div className="Label text-center text-white text-base font-bold font-['Roboto']">Verify</div>
                </div>
                <Link href={`/${PROFILE_EDIT_ROUTE}`} className="w-fit h-12 px-10 py-2.5 border-purpple border-2 rounded-lg justify-center items-center gap-2.5 inline-flex">
                    <div className="Label text-center text-purpple text-base font-bold font-['Roboto']">Cancel</div>
                </Link>
            </div> */}
            <Drawer.Root>
                        <Drawer.Trigger className="w-full">
                            <div className='flex justify-between w-full mt-5'>
                                <div onClick={handleSubmit} className="w-fit h-12 px-10 py-2.5 bg-sky rounded-lg justify-center items-center gap-2.5 inline-flex">
                                    <div className="Label text-center text-white text-base font-bold font-['Roboto']">Verify</div>
                                </div>
                                <Link href={`/${PROFILE_EDIT_ROUTE}`} className="w-fit h-12 px-10 py-2.5 border-purpple border-2 rounded-lg justify-center items-center gap-2.5 inline-flex">
                                    <div className="Label text-center text-purpple text-base font-bold font-['Roboto']">Cancel</div>
                                </Link>
                            </div>
                        </Drawer.Trigger>
                        <Drawer.Portal>
                            <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
                            <Drawer.Title className="text-white">Recovery PIN</Drawer.Title>
                            <Drawer.Content className="bg-purpple rounded-t-[10px] h-[60%] fixed bottom-0 left-0 right-0">
                                <div className="text-white text-xl font-bold font-default p-5">Create Your 6-Digit Pin</div>
                                <div className="text-white text-sm font-normal font-default px-5 mt-2 break-words">This PIN will be required to safeguard your private key and keep your interactions secure.</div>
                                <div className="text-yellow text-sm font-normal font-default px-5 mt-2">Enter your new PIN to continue.</div>
                                <div className="text-white text-sm font-normal font-default px-5 mt-2">KeyGuard PIN</div>
                                <div className="flex justify-center mt-4">
                                    <OtpInput
                                        inputStyle={{
                                            width: '3rem',
                                            height: '3rem',
                                            fontSize: '1.5rem',
                                            borderRadius: '0.5rem',
                                            border: '1px solid #ccc',
                                            backgroundColor: '#fff',
                                            color: '#000',
                                        }}
                                        inputType='number'
                                        value={otp}
                                        onChange={setOtp}
                                        numInputs={6}
                                        renderSeparator={<span className="mx-1"></span>}
                                        renderInput={(props) => <input {...props}/>}
                                    />
                                </div>
                               
                                    {/* <button onClick={() => setSecondOpt(true)} className="bg-sky py-3 rounded-xl">
                                        <span className="font-bold text-white px-10">Continue</span>
                                    </button> */}
                                    <Drawer.Root open={secondOptOpen} onOpenChange={setSecondOptOpen} dismissible={false}>
                                        <Drawer.Trigger className="w-full">
                                            <div className="flex justify-around mt-20">
                                                <button onClick={() => setSecondOptOpen(true)} className="bg-sky py-3 rounded-xl">
                                                    <span className="font-bold text-white px-10">Continue</span>
                                                </button>
                                            </div>
                                        </Drawer.Trigger>
                                        <Drawer.Portal>
                                            <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
                                            <Drawer.Title className="text-white">Payment</Drawer.Title>
                                            <Drawer.Content className="bg-purpple rounded-t-[10px] h-[60%] fixed bottom-0 left-0 right-0">
                                            <div className="text-white text-xl font-bold font-default p-5">Create Your 6-Digit Pin</div>
                                            <div className="text-white text-sm font-normal font-default px-5 mt-2 break-words">Your PIN cannot be recovered if forgotten. However, you can reset it anytime in the settings. Please ensure you remember your new PIN for future use.</div>
                                            <div className="text-yellow text-sm font-normal font-default px-5 mt-2">Re-enter your PIN to confirm.</div>
                                            <div className="text-white text-sm font-normal font-default px-5 mt-2">KeyGuard PIN</div>
                                            <div className="flex justify-center mt-4">
                                                <OtpInput
                                                    inputStyle={{
                                                        width: '3rem',
                                                        height: '3rem',
                                                        fontSize: '1.5rem',
                                                        borderRadius: '0.5rem',
                                                        border: '1px solid #ccc',
                                                        backgroundColor: '#fff',
                                                        color: '#000',
                                                    }}
                                                    inputType='number'
                                                    value={doubleOtp}
                                                    onChange={setDoubleOtp}
                                                    numInputs={6}
                                                    renderSeparator={<span className="mx-1"></span>}
                                                    renderInput={(props) => <input {...props}/>}
                                                />
                                            </div>
                                            <div className="flex justify-around mt-20">
                                                <button onClick={encypt} className="bg-sky py-3 rounded-xl">
                                                    <span className="font-bold text-white px-10">Continue</span>
                                                </button>
                                            </div>
                                            {encryptedPrivateKey && <div>Encrypted Private Key: {encryptedPrivateKey}</div>}
                                            </Drawer.Content>
                                        </Drawer.Portal>
                                    </Drawer.Root>
                                    {/* <button onClick={() => setFirstOptOpen(false)} className="bg-white py-3 rounded-xl">
                                        <span className="font-bold text-purpple px-10">Cancel</span>
                                    </button> */}
                            </Drawer.Content>
                        </Drawer.Portal>
                    </Drawer.Root>
        </div>
    </div>
    )
})

