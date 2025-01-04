import { LockClosedIcon } from "@heroicons/react/24/outline";
import { useEffect, useRef, useState } from "react";
import { Drawer } from "vaul"
import { OtpInput } from 'reactjs-otp-input';
import moment from "moment"
import { customAlphabet } from 'nanoid'
import { decryptSymmetric } from "utils/crypto";
import { createPasskeyKV, createPasskeyRecord } from "client/passkey";
import { supported, create } from "@github/webauthn-json";
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSeparator,
    InputOTPSlot,
  } from "components/ui/input-otp"
import { REGEXP_ONLY_DIGITS } from "input-otp"
import { RPID } from "lib/api/move";
import ShortPrimaryButton from "../ui/short-primary-button";
import ShortSecondaryButton from "../ui/short-secondary-button";

const RegeneratePasskeyDrawer = ({passkeyOpen, onPasskeyOpenChange, newPasskeyName, onNewPasskeyNameChange,
    existingKeys, onPasskeyCreating, myAddress, challenge, user} 
    : {passkeyOpen: boolean, onPasskeyOpenChange: (open: boolean) => void, newPasskeyName: string,
        onNewPasskeyNameChange: (name: string) => void, existingKeys: any, 
        onPasskeyCreating: (isCreating: boolean) => void, myAddress: string, challenge: string, user: any}) => {

    const [decryptedPrivateKey, setDecryptedPrivateKey] = useState('');
    const [passkeyPinOpen, setPasskeyPinOpen] = useState(true)
    const [existingPin, setExistingPin] = useState('')

    const otpInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        // Manually control focus if needed
        if (otpInputRef.current) {
          otpInputRef.current.blur(); // Ensure it is not focused on load
        }
      }, []);

    const handleCancel = () => {
        setExistingPin('')
        setPasskeyPinOpen(true)
        onPasskeyOpenChange(false)
    }

    const createPasskey = async () => {
        onPasskeyCreating(true)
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
        let result = await createPasskeyRecord(newPasskeyName, newPasskeyName, credential, challenge as string, myAddress, user.wallet);
       // console.log('passkey', JSON.stringify(result));
        let passkey = {
            id: result?.userId,
            username: newPasskeyName,
        }
        await createPasskeyKV(passkey, myAddress);
        window.sessionStorage.removeItem('passkey')
        // onNewPasskeyNameChange('')
        // setExistingPin('')
        // setPasskeyPinOpen(true)
        window.location.reload()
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
            //console.log('decryptedPrivateKey', decryptedPrivateKey)
            setPasskeyPinOpen(false)
            setExistingPin('')
        } catch (error) {
            console.error("Decryption failed:", error);
            alert("Decryption failed. Please try again.");
        }
    }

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
            onNewPasskeyNameChange(username)
        }
        let newPasskey = window.sessionStorage.getItem('passkey')
        if (newPasskey) {
            onNewPasskeyNameChange(newPasskey)
        }
    }

    const handleConfirm = async () => {
        await changePasskey()
        await decrypt()
    }

    return (
        <Drawer.Root open={passkeyOpen} defaultOpen={false} dismissible={false}>
            <Drawer.Portal>
                <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
                <Drawer.Title className="text-white">Passkey</Drawer.Title>
                <Drawer.Content className="bg-purpple rounded-t-[10px] h-[60%] fixed bottom-0 left-0 right-0">
                    {!passkeyPinOpen && (
                        <>
                            <div className="text-white text-xl font-bold font-default p-5">Replace Existing Passkey</div>
                            <div className="text-white text-sm font-normal font-default px-5 mt-2 break-words">We will replace your current passkey with a new one.</div>
                            <div className="px-5 mt-2">
                                <div className="border border-white rounded-xl p-2">
                                    <div className="text-white text-sm font-bold font-default">New Passkey Name</div>
                                    <div className="text-white text-sm font-normal font-default">{newPasskeyName}</div>
                                </div>
                            </div>
                            <div className="text-white text-sm font-normal font-default px-5 mt-2">Please confirm to begin the process and complete the update.</div>
                            {/* <div className="flex justify-center mt-20">
                                <button onClick={createPasskey} className="bg-sky py-3 rounded-xl">
                                    <span className="font-bold text-white px-10">Confirm</span>
                                </button>
                                <button onClick={handleCancel} className="border bg-white border-violet-950 py-3 rounded-xl">
                                    <span className="font-bold text-violet-950 px-10">Cancel</span>
                                </button>
                            </div> */}
                            <div className="flex justify-center gap-x-4 mt-20">
                                <ShortPrimaryButton onClick={createPasskey}>
                                    <div className="font-bold text-white px-10">Confirm</div>
                                </ShortPrimaryButton>
                                <ShortSecondaryButton onClick={handleCancel}>
                                    <div className="font-bold text-violet-950">Cancel</div>
                                </ShortSecondaryButton>
                            </div>
                        </>
                    )}
                    {passkeyPinOpen && (
                        <div>
                            <div className="text-white text-xl font-bold font-default p-5">Enter Your Existing PIN</div>
                            {/* <div className="flex justify-center mt-4">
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
                                onChange={(existingPin) => setExistingPin(existingPin)}
                                shouldAutoFocus={false}
                                isInputNum={true}
                                isInputSecure={true}
                                numInputs={6}
                                    separator={<span className="mx-1"></span>}
                                />
                            </div> */}
                            <div className="flex justify-center mt-4 gap-x-2">
                                <InputOTP maxLength={6} value={existingPin} pattern={REGEXP_ONLY_DIGITS}
                                onChange={(value) => setExistingPin(value)}>
                                    <InputOTPGroup className="bg-white text-violet-950">
                                        <InputOTPSlot index={0} />
                                    </InputOTPGroup>
                                    <InputOTPGroup className="bg-white text-violet-950">
                                        <InputOTPSlot index={1} />
                                    </InputOTPGroup>
                                    <InputOTPGroup className="bg-white text-violet-950">
                                        <InputOTPSlot index={2} />
                                    </InputOTPGroup>
                                    <InputOTPGroup className="bg-white text-violet-950">
                                        <InputOTPSlot index={3} />
                                    </InputOTPGroup>
                                    <InputOTPGroup className="bg-white text-violet-950">
                                        <InputOTPSlot index={4} />
                                    </InputOTPGroup>
                                    <InputOTPGroup className="bg-white text-violet-950">
                                        <InputOTPSlot index={5} />
                                    </InputOTPGroup>
                                </InputOTP>
                            </div>
                            {/* <div className="flex justify-around mt-20">
                                <button onClick={handleConfirm} className="bg-sky py-3 rounded-xl">
                                    <span className="font-bold text-white px-10">Confirm</span>
                                </button>
                                <button onClick={handleCancel} className="border bg-white border-violet-950 py-3 rounded-xl">
                                    <span className="font-bold text-violet-950 px-10">Cancel</span>
                                </button>
                            </div> */}
                            <div className="flex justify-center gap-x-4 mt-20">
                                <ShortPrimaryButton onClick={handleConfirm}>
                                    <div className="font-bold text-white">Confirm</div>
                                </ShortPrimaryButton>
                                <ShortSecondaryButton onClick={handleCancel}>
                                    <div className="font-bold text-violet-950">Cancel</div>
                                </ShortSecondaryButton>
                            </div>
                            {/* {decryptedPrivateKey && <div className="text-white text-xl font-bold font-default p-5">{decryptedPrivateKey}</div>} */}
                        </div>
                    )}
                </Drawer.Content>
            </Drawer.Portal>
        </Drawer.Root>
    )
}


export default RegeneratePasskeyDrawer;