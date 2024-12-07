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
import RegeneratePasskeyDrawer from "components/regenerate-passkey-drawer"
import { decryptSymmetric, encryptSymmetric } from "utils/crypto"
import RegenerateRecoveryPinDrawer from "components/regenerate-recovery-pin-drawer"

export const getServerSideProps: GetServerSideProps = async (context: any) => {
    //console.log('in account slug ' + JSON.stringify(context.query))
    const { slug } = context.params as { slug: string };
    let newNostr = ''
    if ( context.query.newNostr ) {
        newNostr = context.query.newNostr as string
        console.log('in nostrNew ' + newNostr)
    }
    let myAddress = slug
    let nostrRes = await getNostrKV(myAddress)
    let existingNostr = null
    if (nostrRes) {
        existingNostr = nostrRes
    }
    let mainRes = await getMainKV(myAddress)
    let existingMain = null
    if (mainRes) {
        existingMain = mainRes
    }
    let passkeyRes = await getPasskeyKV(myAddress)
    let existingPasskey = null
    if (passkeyRes) {
        existingPasskey = passkeyRes
    }
    return { props: { myAddress, existingNostr, newNostr, existingMain, existingPasskey } };
}


export default withZkLoginSessionRequired( ({session, myAddress, existingPasskey, existingNostr } 
    : {session: any, myAddress: string, existingPasskey: any, existingNostr: any }) => {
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
    const [passkeyPinOpen, setPasskeyPinOpen] = useState(false);
    const [passkeyCreating, setPasskeyCreating] = useState(false);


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

    // const createPasskey = async () => {
    //     setPasskeyCreating(true)
    //     const credential = await create({
    //         publicKey: {
    //             challenge: challenge as string,
    //             rp: {
    //                 name: "next-webauthn",
    //                 id: RPID
    //             },
    //             user: { 
    //                 id: window.crypto.randomUUID(),
    //                 name: newPasskeyName,
    //                 displayName: newPasskeyName,
    //             },
    //             pubKeyCredParams: [{ alg: -7, type: "public-key" }],
    //             timeout: 60000,
    //             attestation: "direct",
    //             authenticatorSelection: {
    //                 residentKey: "required",
    //                 userVerification: "required",
    //             },
    //         },
    //     });
    //     let result = await createPasskeyRecord(newPasskeyName, newPasskeyName, credential, challenge as string, myAddress, user.wallet);
    //    // console.log('passkey', JSON.stringify(result));
    //     let passkey = {
    //         id: result?.userId,
    //         username: newPasskeyName,
    //     }
    //     await createPasskeyKV(passkey, myAddress);
    //     window.sessionStorage.removeItem('passkey')
    //     window.location.reload()
    // }

    // const createNostr = async () => {
    //     if (!otp || otp.length !== 6) {
    //         alert("Please enter a 6-digit recovery PIN.");
    //         return;
    //     }
    //     if (!doubleOtp || doubleOtp.length !== 6) {
    //         alert("Please re-enter your 6-digit recovery PIN.");
    //         return;
    //     }
    //     const encryptedResults = await encypt()
    //     if (!encryptedResults) {
    //         alert("Encryption failed. Please try again.")
    //         return
    //     }
    //     await createNostrKV(multisigAddress, {priv: encryptedResults.encryptedPrivateKey, pub: existingKeys.pub, iv: encryptedResults.iv})
    //     window.location.reload()
    // }


    // const encypt = async () => {
    //     if (Number(doubleOtp) !== Number(otp)) {
    //         alert("Double OTP does not match");
    //         return;
    //     }
    //     if (decryptedPrivateKey && existingPin) {
    //         if (doubleOtp.length !== 6) {
    //             alert("Please enter a 6-digit recovery PIN.");
    //             return;
    //         }
    //         // const key = Buffer.from(
    //         //     otp.padEnd(32, '0')
    //         //   ).toString('base64');
    //         const key =  new TextEncoder().encode(doubleOtp.padEnd(32, '0'))
    //         const keyString = Buffer.from(key).toString('base64');
    //         try {
    //             const {ciphertext, iv} = await encryptSymmetric(decryptedPrivateKey, keyString);
    //             // setEncryptedPrivateKey(ciphertext);
    //             // setIv(iv);
    //             return {encryptedPrivateKey: ciphertext, iv: iv}
    //         } catch (error) {
    //             console.error("Encryption failed:", error);
    //             //alert("Encryption failed. Please try again.");
    //         }
    //     } else {
    //         alert("Please generate a private key and enter a 6-digit recovery PIN first.");
    //     }
    // }
    

    const handlePasskeyCancel = (open: boolean) => {
        setPasskeyOpen(open)
    }

    const handlePasskeyPinOpen = (open: boolean) => {
        setPasskeyPinOpen(open)
    }

    const handlePasskeyOpen = (open: boolean) => {
        setPasskeyOpen(open)
        // setPasskeyPinOpen(true)
        // setExistingPin('')
        // setDecryptedPrivateKey('')
    }

    const handleRecoveryOpen = () => {
        setRecoveryOpen(true)
        setNewPinOpen(false)
        setExistingPin('')
        setDecryptedPrivateKey('')
        setDoubleOtp('')
        setOtp('')
    }

    const onExistingPinChange = (pin: string) => {
        setExistingPin(pin)
    }

    const onNewPasskeyNameChange = (name: string) => {
        setNewPasskeyName(name)
    }

    const handlePasskeyCreating = (creating: boolean) => {
        setPasskeyCreating(creating)
    }

    if (passkeyCreating) {
        return <div className="w-screen h-screen flex justify-center items-center">
            <div className="text-sky text-lg font-bold font-default">Creating passkey...</div>
        </div>
    }

    return (
    <div className="w-screen">
        <div className='flex justify-between items-center px-2 mt-2'>
                <div onClick={() => window.location.href = SETTINGS_ROUTE} className='text-sky w-5 h-5'><ArrowLeftIcon/></div>
                <div className='text-center text-sky text-lg font-bold font-default leading-snug'>Privacy & Security</div>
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
            <div className="grid grid-cols-3 bg-gray-200 p-2 w-full">
                <div className="flex flex-col gap-2 col-span-2 justify-center items-start">
                    <div className="text-violet-950 text-sm font-bold font-default">Passkey Name</div>
                    <div className="text-violet-950 text-sm font-normal font-default break-words">{passkeyName}</div>
                </div>
                <div onClick={() => handlePasskeyOpen(true)} className="col-span-1 flex flex-col items-center    justify-center">
                    <div className="h-9 w-9 rounded-full bg-sky flex justify-center items-center">
                        <LockClosedIcon className="w-5 h-5 text-white"/>
                    </div>
                    <div className="text-center text-sky text-xs font-normal font-default"> Regenerate </div>
                    <div className="text-center text-sky text-xs font-normal font-default">  passkey </div>
                </div>
            </div>
            <RegeneratePasskeyDrawer 
                passkeyOpen={passkeyOpen}
                onPasskeyOpenChange={() => handlePasskeyOpen(false)} 
                newPasskeyName={newPasskeyName}
                onNewPasskeyNameChange={(name) => onNewPasskeyNameChange(name)}
                existingKeys={existingKeys}
                onPasskeyCreating={handlePasskeyCreating} 
                myAddress={myAddress}
                challenge={challenge}
                user={user}
            />
        </div>
        <div className="px-2 mt-2">
            <div className="text-violet-950 text-lg font-bold font-default">Nostr Account</div>
            <div className="grid grid-cols-3 bg-gray-200 p-2 w-full">
                <div className="flex flex-col gap-2 col-span-2 justify-center items-start">
                    <div className="text-violet-950 text-sm font-bold font-default">Public Key</div>
                    <div className="text-violet-950 text-sm font-normal font-default break-all">{existingKeys && nip19.npubEncode(existingKeys.pub)}</div>
                    <div className="text-violet-950 text-sm font-bold font-default">Private Key</div>
                    <div className="text-violet-950 text-sm font-normal font-default break-all mt-2">xxxxxxxxxxxxxxxxxxxxxxxxxxxx</div>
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
                <div onClick={handleRecoveryOpen} className="col-span-1 flex flex-col items-center justify-center">
                    <div className="h-9 w-9 rounded-full bg-sky flex justify-center items-center">
                        <LockClosedIcon className="w-5 h-5 text-white"/>
                    </div>
                    <div className="text-center text-sky text-xs font-normal font-default">Regenerate </div>
                    <div className="text-center text-sky text-xs font-normal font-default">PIN</div>
                </div>
            </div>
            <RegenerateRecoveryPinDrawer 
                recoveryOpen={recoveryOpen} 
                onRecoveryOpenChange={handleRecoveryOpen}
                existingKeys={existingKeys} 
                myAddress={myAddress}
            />
        </div>
    </div>)
})

