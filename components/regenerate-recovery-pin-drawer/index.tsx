import { Drawer } from "vaul"
import { OtpInput } from 'reactjs-otp-input';

import { LockClosedIcon } from "@heroicons/react/24/outline"
import { decryptSymmetric, encryptSymmetric } from "utils/crypto";
import { useEffect, useRef, useState } from "react";
import { createNostrKV } from "client/nostr";

const RegenerateRecoveryPinDrawer = ({recoveryOpen, onRecoveryOpenChange, existingKeys, myAddress} 
    : {recoveryOpen: boolean, onRecoveryOpenChange: (open: boolean) => void,
        existingKeys: any, myAddress: string}) => {

    const [existingPin, setExistingPin] = useState('')
    const [otp, setOtp] = useState('')
    const [doubleOtp, setDoubleOtp] = useState('')
    const [newPinOpen, setNewPinOpen] = useState(false)
    const [decryptedPrivateKey, setDecryptedPrivateKey] = useState('')

    const otpInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        // Manually control focus if needed
        if (otpInputRef.current) {
          otpInputRef.current.blur(); // Ensure it is not focused on load
        }
      }, []);
    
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
        await createNostrKV(myAddress, {priv: encryptedResults.encryptedPrivateKey, pub: existingKeys.pub, iv: encryptedResults.iv})
        setOtp('')
        setDoubleOtp('')
        setExistingPin('')
        setDecryptedPrivateKey('')
        onRecoveryOpenChange(false)
        window.location.reload()
    }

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
                //alert("Encryption failed. Please try again.");
            }
        } else {
            alert("Please generate a private key and enter a 6-digit recovery PIN first.");
        }
    }

    const handleCancel = () => {
        // TODO clear certain state
        setOtp('')
        setDoubleOtp('')
        setExistingPin('')
        setDecryptedPrivateKey('')
        onRecoveryOpenChange(false)
    }

    return (
        <Drawer.Root open={recoveryOpen} defaultOpen={false} dismissible={false}>
        <Drawer.Portal>
            <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
            <Drawer.Title className="text-white">Recovery PIN</Drawer.Title>
            <Drawer.Content className="bg-purpple rounded-t-[10px] h-[50%] fixed bottom-0 left-0 right-0">
                {!newPinOpen &&  
                <div>
                    <div className="text-white text-xl font-bold font-default p-5">Enter Your Existing PIN</div>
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
                            onChange={(pin) => setExistingPin(pin)}
                            shouldAutoFocus={false}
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
                        <button onClick={handleCancel} className="border bg-white border-violet-950 py-3 rounded-xl">
                            <span className="font-bold text-violet-950 px-10">Cancel</span>
                        </button>
                    </div>
                {/* {decryptedPrivateKey && <div className="text-white text-xl font-bold font-default p-5">{decryptedPrivateKey}</div>} */}
                </div>}
                {newPinOpen && 
                <div>
                    <div className="text-white text-xl font-bold font-default p-5">Create Your 6-Digit Pin</div>
                    <div className="text-white text-sm font-normal font-default px-5 mt-2 break-all">Your PIN cannot be recovered if forgotten. However, you can reset it anytime in the settings. Please ensure you remember your new PIN for future use.</div>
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
                        onChange={(otp) => setOtp(otp)}
                        shouldAutoFocus={false}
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
                        onChange={(otp) => setDoubleOtp(otp)}
                        numInputs={6}
                        separator={<span className="mx-1"></span>}
                        />
                    </div>
                    <div className="flex justify-around mt-20">
                        <button onClick={createNostr} className="bg-sky py-3 rounded-xl">
                        <span className="font-bold text-white px-10">Confirm</span>
                    </button>
                    <button onClick={handleCancel} className="border bg-white border-violet-950 py-3 rounded-xl">
                        <span className="font-bold text-violet-950 px-10">Cancel</span>
                        </button>
                    </div>
                </div>}
            </Drawer.Content>
        </Drawer.Portal>
    </Drawer.Root>
    )
}

export default RegenerateRecoveryPinDrawer  