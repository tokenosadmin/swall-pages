import { ArrowLeftIcon, LockClosedIcon } from "@heroicons/react/24/outline"
import { DEFAULT_AVATAR, SETTINGS_PRIVACY_ROUTE, SETTINGS_ROUTE } from "const"
import { withZkLoginSessionRequired } from "lib/zklogin/client"
import { useEffect, useState } from "react"
import { Drawer } from "vaul"
import { OtpInput } from 'reactjs-otp-input';
import { GetServerSideProps } from "next"
import { RPID } from "lib/api/move";
import { createNostrKV, getNostrKV } from "client/nostr"
import { getMainKV } from "client"
import { createPasskeyKV, createPasskeyRecord, getPasskeyKV } from "client/passkey"
import { supported, create } from "@github/webauthn-json";
import { nip19, nip21 } from "nostr-tools"
import { customAlphabet } from 'nanoid'
import moment from "moment"
import { generateChallenge } from "lib/passkey"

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
    let passkeyRes = await getPasskeyKV(multisigAddress)
    let existingPasskey = null
    if (passkeyRes) {
        existingPasskey = passkeyRes
    }
    return { props: { multisigAddress, existingNostr, newNostr, existingMain, existingPasskey } };
}


export default withZkLoginSessionRequired( ({session, multisigAddress, existingPasskey, existingNostr, existingMain} 
    : {session: any, multisigAddress: string, existingPasskey: any, existingNostr: any, existingMain: any}) => {
    const { user } = session
    const [passkeyOpen, setPasskeyOpen] = useState(false)
    const [recoveryOpen, setRecoveryOpen] = useState(false)
    const [otp, setOtp] = useState('');
    const [doubleOtp, setDoubleOtp] = useState('');
    const [existingPin, setExistingPin] = useState('');
    const [passkeyName, setPasskeyName] = useState('');
    const [existingKeys, setExistingKeys] = useState<any>(null);
    const [newPasskeyName, setNewPasskeyName] = useState('');
    const [isAvailable, setIsAvailable] = useState(false);
    const [challenge, setChallenge] = useState('');
    const [decryptedPrivateKey, setDecryptedPrivateKey] = useState('');
    const [newPinOpen, setNewPinOpen] = useState(false);
    useEffect(() => {
        const checkAvailability = async () => {
          const available =
            await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
          setIsAvailable(available && supported());
          
        };
        checkAvailability();
    }, []);

     
    useEffect(() => {
            const createChallenge = () => {
                const challenge = generateChallenge();
                //sessionStorage.setItem("challenge", challenge);
                setChallenge(challenge);
            }
            createChallenge();
    }, [])

    useEffect(() => {
        console.log('existingPasskey', JSON.stringify(existingPasskey))
        setPasskeyName(existingPasskey.username)
    }, [existingPasskey])

    useEffect(() => {
        console.log('existingNostr', JSON.stringify(existingNostr))
        setExistingKeys(existingNostr)
    }, [existingNostr])

    const changePasskey = () => {
        let username = window.sessionStorage.getItem('passkey')
        if (!username) {
            const today = moment().format('YYYYMMDD')
            const nanoid = customAlphabet(
                '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
                10
            )
            let username = 'Swall-' + today + nanoid()
            window.sessionStorage.setItem('passkey', username)
            setNewPasskeyName(username)
        }
        let newPasskey = window.sessionStorage.getItem('passkey')
        if (newPasskey) {
            setNewPasskeyName(newPasskey)
        }
    }

    const createPasskey = async () => {
        const credential = await create({
            publicKey: {
                challenge: challenge as string,
                rp: {
                    name: "next-webauthn",
                    id: RPID
                },
                user: { 
                    id: window.crypto.randomUUID(),
                    name: newPasskeyName,
                    displayName: newPasskeyName,
                },
                pubKeyCredParams: [{ alg: -7, type: "public-key" }],
                timeout: 60000,
                attestation: "direct",
                authenticatorSelection: {
                    residentKey: "required",
                    userVerification: "required",
                },
            },
        });
        let result = await createPasskeyRecord(newPasskeyName, newPasskeyName, credential, challenge as string, multisigAddress, user.wallet);
       // console.log('passkey', JSON.stringify(result));
        let passkey = {
            id: result?.userId,
            username: newPasskeyName,
        }
        await createPasskeyKV(passkey, multisigAddress);
        window.sessionStorage.removeItem('passkey')
        window.location.reload()
        setPasskeyOpen(false)
       // await fetchPasskeys();
       // setLoading(!loading);
    }

    const createNostr = async () => {
        if (!otp || otp.length !== 6) {
            alert("Please enter a 6-digit recovery PIN.");
            return;
        }
        if (!doubleOtp || doubleOtp.length !== 6) {
            alert("Please re-enter your 6-digit recovery PIN.");
            return;
        }
        const encryptedResults = await encypt()
        if (!encryptedResults) {
            alert("Encryption failed. Please try again.")
            return
        }
        await createNostrKV(multisigAddress, {priv: encryptedResults.encryptedPrivateKey, pub: existingKeys.pub, iv: encryptedResults.iv})
        window.location.reload()
        // setRecoveryOpen(false)
        // setNewPinOpen(false)
        // setExistingPin('')
        // setOtp('')
        // setDoubleOtp('')
    }

    const decryptSymmetric = async (ciphertext: string, iv: string, key: string) => {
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

      const decrypt = async () => {
        if (!existingKeys) {
            alert("Please import your Nostr account first.")
            return
        }
        const encryptedPrivateKey = existingKeys.priv
        console.log('encryptedPrivateKey', encryptedPrivateKey)
        const iv = existingKeys.iv
        console.log('iv', iv)
        const publicKey = existingKeys.pub
        console.log('publicKey', publicKey)
        //if (encryptedPrivateKey && iv && decryptOtp) {
            const key = Buffer.from(
                existingPin.padEnd(32, '0')
              ).toString('base64');
            try {
                const decryptedPrivateKey = await decryptSymmetric(encryptedPrivateKey, iv, key);
                setDecryptedPrivateKey(decryptedPrivateKey);
                setNewPinOpen(true)
            } catch (error) {
                console.error("Decryption failed:", error);
                alert("Decryption failed. Please try again.");
            }
            
       // }
      }
    
    //   const decrypt2 = async () => {
    //     console.log('encryptedPrivateKey', encryptedPrivateKey)
    //     console.log('iv', iv)
    //     console.log('otp', otp)
    //     if (Number(decryptOtp) !== Number(otp)) {
    //         alert("Recovery PIN not correct");
    //         return;
    //     }
    //     if (encryptedPrivateKey && iv && otp && decryptOtp) {
    //         const key = Buffer.from(
    //             decryptOtp.padEnd(32, '0')
    //           ).toString('base64');
    //         try {
    //             const decryptedPrivateKey = await decryptSymmetric(encryptedPrivateKey, iv, key);
    //             setDecryptedPrivateKey(decryptedPrivateKey);
    //         } catch (error) {
    //             console.error("Decryption failed:", error);
    //             alert("Decryption failed. Please try again.");
    //         }
    //     }
    //   }
    const encypt = async () => {
        if (Number(doubleOtp) !== Number(otp)) {
            alert("Double OTP does not match");
            return;
        }
        if (decryptedPrivateKey && existingPin) {
            if (doubleOtp.length !== 6) {
                alert("Please enter a 6-digit recovery PIN.");
                return;
            }
            // const key = Buffer.from(
            //     otp.padEnd(32, '0')
            //   ).toString('base64');
            const key =  new TextEncoder().encode(doubleOtp.padEnd(32, '0'))
            const keyString = Buffer.from(key).toString('base64');
            try {
                const {ciphertext, iv} = await encryptSymmetric(decryptedPrivateKey, keyString);
                // setEncryptedPrivateKey(ciphertext);
                // setIv(iv);
                return {encryptedPrivateKey: ciphertext, iv: iv}
            } catch (error) {
                console.error("Encryption failed:", error);
                alert("Encryption failed. Please try again.");
            }
        } else {
            alert("Please generate a private key and enter a 6-digit recovery PIN first.");
        }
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
    <div className="w-screen">
        <div className='flex justify-between items-center px-2 mt-2'>
                <div onClick={() => window.location.href = SETTINGS_ROUTE} className='text-sky w-5 h-5'><ArrowLeftIcon/></div>
                <div className='text-center text-sky text-lg font-bold font-default leading-snug'>Import Nostr Account</div>
                <img src={`${DEFAULT_AVATAR}`} className='h-8 w-8 rounded-full'/>
        </div>
        <div className="px-2 mt-2">
            <div className="text-violet-950 text-lg font-bold font-default mt-2">
            Your Current Security Settings
            </div>
            <div className="text-violet-950 text-sm font-normal font-default mt-2">
            Keep your account secure by managing your passkey and pin. These security features ensure that only you can access your account and authorize transactions. You can replace your existing passkey and pin anytime.
            </div>
        </div>
        <div className="px-2 mt-2">
            <div className="text-violet-950 text-lg font-bold font-default mt-2">Device Passkey</div>
            <Drawer.Root open={passkeyOpen} onOpenChange={setPasskeyOpen} defaultOpen={false} dismissible={false}>
                <Drawer.Trigger className="w-full">
                    <div className="grid grid-cols-3 bg-gray-200 p-2 w-full">
                        <div className="flex flex-col gap-2 col-span-2 justify-center items-start">
                            <div className="text-violet-950 text-sm font-bold font-default">Passkey Name</div>
                            <div className="text-violet-950 text-sm font-normal font-default break-words">{passkeyName}</div>
                        </div>
                        <div className="col-span-1 flex flex-col items-center    justify-center">
                            <div onClick={changePasskey} className="h-9 w-9 rounded-full bg-sky flex justify-center items-center">
                                <LockClosedIcon className="w-5 h-5 text-white"/>
                            </div>
                            <div className="text-center text-sky text-xs font-normal font-default"> Regenerate </div>
                            <div className="text-center text-sky text-xs font-normal font-default">  passkey </div>
                        </div>
                    </div>
                </Drawer.Trigger>
                <Drawer.Portal>
                    <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
                    <Drawer.Title className="text-white">Passkey</Drawer.Title>
                    <Drawer.Content className="bg-purpple rounded-t-[10px] h-[60%] fixed bottom-0 left-0 right-0">
                        <div className="text-white text-xl font-bold font-default p-5">Replace Existing Passkey</div>
                        <div className="text-white text-sm font-normal font-default px-5 mt-2 break-words">We will replace your current passkey with a new one.</div>
                        <div className="px-5 mt-2">
                            <div className="border border-white rounded-xl p-2">
                                <div className="text-white text-sm font-bold font-default">New Passkey Name</div>
                            <div className="text-white text-sm font-normal font-default">{newPasskeyName}</div>
                        </div>
                        </div>
                        <div className="text-white text-sm font-normal font-default px-5 mt-2">Please confirm to begin the process and complete the update.</div>
                        <div className="flex justify-around mt-20">
                            <button onClick={createPasskey} className="bg-sky py-3 rounded-xl">
                                <span className="font-bold text-white px-10">Confirm</span>
                            </button>
                            <button onClick={() => setPasskeyOpen(false)} className="border bg-white border-violet-950 py-3 rounded-xl">
                                <span className="font-bold text-violet-950 px-10">Cancel</span>
                            </button>
                        </div>
                    </Drawer.Content>
                </Drawer.Portal>
            </Drawer.Root>
        </div>
        <div className="px-2 mt-2">
            <div className="text-violet-950 text-lg font-bold font-default">Nostr Account</div>
            <Drawer.Root open={recoveryOpen} onOpenChange={setRecoveryOpen} defaultOpen={false} dismissible={false}>
                <Drawer.Trigger className="w-full">
                    <div className="grid grid-cols-3 bg-gray-200 p-2 w-full">
                        <div className="flex flex-col gap-2 col-span-2 justify-center items-start">
                            <div className="text-violet-950 text-sm font-bold font-default">Public Key</div>
                            <div className="text-violet-950 text-sm font-normal font-default break-words">{existingKeys && nip19.npubEncode(existingKeys.pub)}</div>
                            <div className="text-violet-950 text-sm font-bold font-default">Private Key</div>
                            <div className="text-violet-950 text-sm font-normal font-default break-words mt-2">xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx</div>
                            <div className="text-violet-950 text-sm font-bold font-default mt-2">KeyGuard PIN</div>
                            <div className="flex justify-center items-center gap-x-2 mt-2">
                                <div className="w-9 h-9 bg-white rounded-xl border-2 border-violet-950 flex justify-center items-center">
                                    *
                                </div>
                                <div className="w-9 h-9 bg-white rounded-xl border-2 border-violet-950 flex justify-center items-center">
                                    *
                                </div>
                                <div className="w-9 h-9 bg-white rounded-xl border-2 border-violet-950 flex justify-center items-center">
                                    *
                                </div>
                                <div className="w-9 h-9 bg-white rounded-xl border-2 border-violet-950 flex justify-center items-center">
                                    *
                                </div>
                                <div className="w-9 h-9 bg-white rounded-xl border-2 border-violet-950 flex justify-center items-center">
                                *
                                </div>
                                <div className="w-9 h-9 bg-white rounded-xl border-2 border-violet-950 flex justify-center items-center">
                                *
                                </div>
                            </div>
                        </div>
                        <div className="col-span-1 flex flex-col items-center justify-center">
                            <div onClick={() => setRecoveryOpen(true)} className="h-9 w-9 rounded-full bg-sky flex justify-center items-center">
                                <LockClosedIcon className="w-5 h-5 text-white"/>
                            </div>
                            <div className="text-center text-sky text-xs font-normal font-default">Regenerate </div>
                            <div className="text-center text-sky text-xs font-normal font-default">PIN</div>
                        </div>
                    </div>
                </Drawer.Trigger>
                <Drawer.Portal>
                    <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
                    <Drawer.Title className="text-white">Recovery PIN</Drawer.Title>
                    <Drawer.Content className="bg-purpple rounded-t-[10px] h-[90%] fixed bottom-0 left-0 right-0">
                        {!newPinOpen &&  
                        <div>
                            <div className="text-white text-xl font-bold font-default p-5">Your Existing PIN</div>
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
                                value={existingPin}
                                onChange={setExistingPin}
                                shouldAutoFocus={true}
                                isInputNum={true}
                                isInputSecure={true}
                                numInputs={6}
                                    separator={<span className="mx-1"></span>}
                                />
                            </div>
                            <div className="flex justify-around mt-20">
                                <button onClick={decrypt} className="bg-sky py-3 rounded-xl">
                                    <span className="font-bold text-white px-10">Confirm</span>
                                </button>
                                <button onClick={() => setRecoveryOpen(false)} className="border bg-white border-violet-950 py-3 rounded-xl">
                                    <span className="font-bold text-violet-950 px-10">Cancel</span>
                                </button>
                            </div>
                        {decryptedPrivateKey && <div className="text-white text-xl font-bold font-default p-5">{decryptedPrivateKey}</div>}
                        </div>}
                        {newPinOpen && 
                        <div>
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
                                value={otp}
                                onChange={setOtp}
                                shouldAutoFocus={true}
                                isInputNum={true}
                                isInputSecure={true}
                                numInputs={6}
                                separator={<span className="mx-1"></span>}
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
                                value={doubleOtp}
                                shouldAutoFocus={false}
                                isInputNum={true}
                                isInputSecure={true}
                                onChange={setDoubleOtp}
                                numInputs={6}
                                separator={<span className="mx-1"></span>}
                                />
                            </div>
                            <div className="flex justify-around mt-20">
                                <button onClick={createNostr} className="bg-sky py-3 rounded-xl">
                                <span className="font-bold text-white px-10">Confirm</span>
                            </button>
                            <button onClick={() => setRecoveryOpen(false)} className="border bg-white border-violet-950 py-3 rounded-xl">
                                <span className="font-bold text-violet-950 px-10">Cancel</span>
                                </button>
                            </div>
                        </div>}

                    </Drawer.Content>
                </Drawer.Portal>
            </Drawer.Root>
        </div>
    </div>)
})

