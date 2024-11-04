import { CONFIRM_ROUTE, NOSTR_CREATE_KV_API_ROUTE, NOSTR_CREATE_ROUTE, RECOVERY_MAIN_RETRIEVE_KV_API_ROUTE } from "const";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { GetServerSideProps } from "next";
import { useRouter } from "next/router";
import { generatePrivateKey, getPublicKey, nip19 } from "nostr-tools";
import OtpInput from 'react-otp-input';
import { useEffect, useState } from "react";
import { createNostrKV, getNostrKV } from "client/nostr";
import { getMainKV } from "client";
import { EllipsisHorizontalCircleIcon, LockClosedIcon, XCircleIcon } from "@heroicons/react/24/outline";
import * as Separator  from "@radix-ui/react-separator";
import Image from 'next/image'
import { CheckCircleIcon } from "@heroicons/react/24/outline";
import { Drawer } from "vaul";



export const getServerSideProps: GetServerSideProps = async (context: any) => {
    //console.log('in account slug ' + JSON.stringify(context.query))
    const { slug } = context.params as { slug: string };
    let newNostr = ''
    if ( context.query.newNostr ) {
        newNostr = context.query.newNostr as string
        console.log('in nostrNew ' + newNostr)
    }
    let multisigAddress = slug
    let nostrRes = await getNostrKV(multisigAddress)
    let existingNostr = null
    if (nostrRes) {
        existingNostr = nostrRes
    }
    let mainRes = await getMainKV(multisigAddress)
    let existingMain = null
    if (mainRes) {
        existingMain = mainRes
    }
    return { props: { multisigAddress, existingNostr, newNostr, existingMain } };
}


export default withZkLoginSessionRequired( ({session, multisigAddress, existingNostr, newNostr, existingMain} 
    : {session: any, multisigAddress: string, existingNostr: any, newNostr: string, existingMain: any}) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const [privateKey, setPrivateKey] = useState<string | null>(null);
    const [publicKey, setPublicKey] = useState<string | null>(null);
    const [recovery, setRecovery] = useState<boolean>(false);
    const [decrypt, setDecrypt] = useState<boolean>(false);
    const [otp, setOtp] = useState('');
    const [doubleOtp, setDoubleOtp] = useState('');
    const [decryptOtp, setDecryptOtp] = useState('');
    const [optOpen, setOptOpen] = useState(false);
    const [secondOptOpen, setSecondOptOpen] = useState(false);
    const [firstOpt, setFirstOpt] = useState('');
    const [secondOpt, setSecondOpt] = useState('');
    const [encryptedPrivateKey, setEncryptedPrivateKey] = useState<string | null>(null);
    const [iv, setIv] = useState<string | null>(null);
    const [decryptedPrivateKey, setDecryptedPrivateKey] = useState<string | null>(null);
    const [main, setMain] = useState<any>(null);
    const router = useRouter();
    const redirect = router.query.redirectTo
    const asPath = router.asPath

    const nostrNew: boolean = newNostr ? true : false

    useEffect(() => {
        const addNostr = async () => {
            //const storedMain = window.sessionStorage.getItem(MAIN_SUFFIX);
            let redirectURL = ''
            if (redirect && redirect.length > 0 && redirect !== asPath) {
                redirectURL = window.location.origin + `${NOSTR_CREATE_ROUTE}/${multisigAddress}?redirectTo=${redirect}`
            } else {
                redirectURL = window.location.origin + `${NOSTR_CREATE_ROUTE}/${multisigAddress}`
            }
            if (user) {
                console.log('nostrNew', !existingNostr, nostrNew)
                if (existingMain) {
                    //console.log('existingMain', existingMain)
                    setMain(existingMain)
                }
                if (nostrNew && !existingNostr) {
                    // await createRecoveryKV({current_address: user.wallet, recovery: newrecord})
                    const privateKey = generatePrivateKey();
                    const publicKey = getPublicKey(privateKey);
                    window.sessionStorage.setItem('keys', JSON.stringify({priv: privateKey, pub: publicKey}));
                    // setPrivateKey(privateKey);
                    // setPublicKey(publicKey);
                   router.replace(redirectURL, undefined, { shallow: true })
                }
                let keysString = window.sessionStorage.getItem('keys')
                if (keysString) {
                    let keys = JSON.parse(keysString as string)
                    setPrivateKey(keys.priv);
                    setPublicKey(keys.pub);
                    console.log('keys', keys)
                }
                router.replace(redirectURL, undefined, { shallow: true })
            }
        }
        addNostr()
    }, [user, nostrNew])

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
        if (redirect && redirect.length > 0 && redirect !== asPath) {
            window.location.replace(`${CONFIRM_ROUTE}/?redirectTo=${redirect}`)
        } else {
            window.location.replace(`${CONFIRM_ROUTE}/`)
        }
        
    }

    
    // const createNostrKV = async ( multisigAddress: string, nostr: any ) => {
    //     const result = await fetch(`${NOSTR_CREATE_KV_API_ROUTE}`, {
    //         method: "POST",
    //         body: JSON.stringify({ nostr, multisigAddress }),
    //         headers: {
    //           "Content-Type": "application/json",
    //         },
    //       });
    //       const data = await result.json();
    //       console.log('data', JSON.stringify(data))
    // }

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
        setOptOpen(false);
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
                    {main ? <Image src={main.picture} width={500} height={500}  className="rounded-full" alt="profile"/> 
                    : 
                    <Image src='https://abs.twimg.com/sticky/default_profile_images/default_profile.png' width={500} height={500}  className="rounded-full" alt="profile"/>}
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
                <div className=" text-violet-950 text-base font-normal font-default mt-2 break-words">{privateKey && nip19.nsecEncode(privateKey)}</div>
            </div>
            <div className="w-full px-5 mt-4">
                <div className=" text-violet-950 text-base font-bold font-default mt-2">KeyGuard PIN</div>
                <div className="flex justify-center items-center gap-x-1 mt-2">
                    <div className="w-8 h-8 rounded-xl border-2 border-violet-950 flex justify-center items-center">
                        {doubleOtp.length > 0 ? doubleOtp[0] : '-'}
                    </div>
                    <div className="w-8 h-8 rounded-xl border-2 border-violet-950 flex justify-center items-center">
                        {doubleOtp.length > 1 ? doubleOtp[1] : '-'}
                    </div>
                    <div className="w-8 h-8 rounded-xl border-2 border-violet-950 flex justify-center items-center">
                        {doubleOtp.length > 2 ? doubleOtp[2] : '-'}
                    </div>
                    <div className="w-8 h-8 rounded-xl border-2 border-violet-950 flex justify-center items-center">
                        {doubleOtp.length > 3 ? doubleOtp[3] : '-'}
                    </div>
                    <div className="w-8 h-8 rounded-xl border-2 border-violet-950 flex justify-center items-center">
                        {doubleOtp.length > 4 ? doubleOtp[4] : '-'}
                    </div>
                    <div className="w-8 h-8 rounded-xl border-2 border-violet-950 flex justify-center items-center">
                        {doubleOtp.length > 5 ? doubleOtp[5] : '-'}
                    </div>
                    {/* <div className="w-9 h-9  rounded-full bg-sky flex justify-center items-center">
                        <LockClosedIcon className="w-6 h-6 text-white"/>
                    </div> */}
                    <Drawer.Root open={optOpen} onOpenChange={setOptOpen} defaultOpen={false}>
                        <Drawer.Trigger>
                            <div className="flex justify-around">
                                <div onClick={() => setOptOpen(true)} className="h-8 w-8 rounded-full bg-sky flex justify-center items-center">
                                    <LockClosedIcon className="w-5 h-5 text-white"/>
                                </div>
                            </div>
                        </Drawer.Trigger>
                        <Drawer.Portal>
                            <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
                            <Drawer.Title className="text-white">Recovery PIN</Drawer.Title>
                            <Drawer.Content className="bg-purpple rounded-t-[10px] h-[60%] fixed bottom-0 left-0 right-0">
                                <div className="text-white text-xl font-bold font-default p-5">Create Your 6-Digit Pin</div>
                                <div className="text-white text-sm font-normal font-default px-5 mt-2 break-words">This PIN will be required to safeguard your private key and keep your interactions secure.</div>
                                <div className="text-yellow text-sm font-normal font-default px-5 mt-2">Enter your new PIN to continue.</div>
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
                                <div className="text-yellow text-sm font-normal font-default px-5 mt-2">Confirm your PIN</div>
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
                                        <span className="font-bold text-white px-10">Confirm</span>
                                    </button>
                                    <button onClick={() => setOptOpen(false)} className="border bg-white border-violet-950 py-3 rounded-xl">
                                        <span className="font-bold text-violet-950 px-10">Cancel</span>
                                    </button>
                                </div>
                               
                                    {/* <button onClick={() => setSecondOpt(true)} className="bg-sky py-3 rounded-xl">
                                        <span className="font-bold text-white px-10">Continue</span>
                                    </button> */}
                                    {/* <Drawer.Root>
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
                                                    <span className="font-bold text-white px-10">Confirm</span>
                                                </button>
                                            </div>
                                            {encryptedPrivateKey && <div>Encrypted Private Key: {encryptedPrivateKey}</div>}
                                            </Drawer.Content>
                                        </Drawer.Portal>
                                    </Drawer.Root> */}
                                    {/* <button onClick={() => setFirstOptOpen(false)} className="bg-white py-3 rounded-xl">
                                        <span className="font-bold text-purpple px-10">Cancel</span>
                                    </button> */}
                            </Drawer.Content>
                        </Drawer.Portal>
                    </Drawer.Root>
                </div>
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
                <div onClick={createNostr} className="bg-sky py-2.5 rounded-lg flex justify-center">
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

