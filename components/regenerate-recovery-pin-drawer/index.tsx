import { Drawer } from "vaul"
import { OtpInput } from 'reactjs-otp-input';

import { LockClosedIcon } from "@heroicons/react/24/outline"
import { decryptSymmetric } from "utils/crypto";

const RegenerateRecoveryPinDrawer = ({recoveryOpen, onCancel, newPinOpen, onNewPinOpenChange, otp, onOtpChange, 
    doubleOtp, onDoubleOtpChange,existingKeys, existingPin, onExistingPinChange, decryptedPrivateKey, onDecryptedPrivateKeyChange, createNostr} 
    : {recoveryOpen: boolean, onCancel: (open: boolean) => void, newPinOpen: boolean, onNewPinOpenChange: (open: boolean) => void, 
        otp: string, onOtpChange: (otp: string) => void, doubleOtp: string, onDoubleOtpChange: (otp: string) => void,
        existingKeys: any, existingPin: string, onExistingPinChange: (pin: string) => void, decryptedPrivateKey: string, onDecryptedPrivateKeyChange: (key: string) => void, createNostr: () => void}) => {

    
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
            onDecryptedPrivateKeyChange(decryptedPrivateKey);
            //console.log('decryptedPrivateKey', decryptedPrivateKey)
            onNewPinOpenChange(true)
        } catch (error) {
            console.error("Decryption failed:", error);
            alert("Decryption failed. Please try again.");
        }
    }

    return (
        <Drawer.Root open={recoveryOpen} defaultOpen={false} dismissible={false}>
        {/* <Drawer.Trigger className="w-full">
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
        </Drawer.Trigger> */}
        <Drawer.Portal>
            <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
            <Drawer.Title className="text-white">Recovery PIN</Drawer.Title>
            <Drawer.Content className="bg-purpple rounded-t-[10px] h-[80%] fixed bottom-0 left-0 right-0">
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
                        onChange={(pin) => onExistingPinChange(pin)}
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
                        <button onClick={() => onCancel(false)} className="border bg-white border-violet-950 py-3 rounded-xl">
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
                        onChange={(otp) => onOtpChange(otp)}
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
                        onChange={(otp) => onDoubleOtpChange(otp)}
                        numInputs={6}
                        separator={<span className="mx-1"></span>}
                        />
                    </div>
                    <div className="flex justify-around mt-20">
                        <button onClick={createNostr} className="bg-sky py-3 rounded-xl">
                        <span className="font-bold text-white px-10">Confirm</span>
                    </button>
                    <button onClick={() => onCancel(false)} className="border bg-white border-violet-950 py-3 rounded-xl">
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