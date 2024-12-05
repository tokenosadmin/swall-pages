import { LockClosedIcon } from "@heroicons/react/24/outline";
import { useState } from "react";
import { Drawer } from "vaul"
import { OtpInput } from 'reactjs-otp-input';
import moment from "moment"
import { customAlphabet } from 'nanoid'
import { decryptSymmetric } from "utils/crypto";

const RegeneratePasskeyDrawer = ({passkeyOpen, passkeyPinOpen, onPasskeyPinOpen, newPasskeyName, onNewPasskeyNameChange,
    onCancel, existingPin, onExistingPinChange, existingKeys, createPasskey} 
    : {passkeyOpen: boolean, passkeyPinOpen: boolean, onPasskeyPinOpen: (open: boolean) => void, 
        newPasskeyName: string, onNewPasskeyNameChange: (name: string) => void,
        onCancel: (open: boolean) => void, existingPin: string, onExistingPinChange: (pin: string) => void, 
        existingKeys: any, createPasskey: () => void}) => {

   // const [pinOpen, setPinOpen] = useState(true);
    //const [existingPin, setExistingPin] = useState('');
    const [decryptedPrivateKey, setDecryptedPrivateKey] = useState('');
    //const [newPasskeyName, setNewPasskeyName] = useState('');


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
            onPasskeyPinOpen(false)
        } catch (error) {
            console.error("Decryption failed:", error);
            alert("Decryption failed. Please try again.");
        }
    }

    const changePasskey = () => {
        onNewPasskeyNameChange('')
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
            {/* <Drawer.Trigger className="w-full">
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
            </Drawer.Trigger> */}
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
                            <div className="flex justify-around mt-20">
                                <button onClick={createPasskey} className="bg-sky py-3 rounded-xl">
                                    <span className="font-bold text-white px-10">Confirm</span>
                                </button>
                                <button onClick={() => onCancel(false)} className="border bg-white border-violet-950 py-3 rounded-xl">
                                    <span className="font-bold text-violet-950 px-10">Cancel</span>
                                </button>
                            </div>
                        </>
                    )}
                    {passkeyPinOpen && (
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
                                onChange={(existingPin) => onExistingPinChange(existingPin)}
                                shouldAutoFocus={true}
                                isInputNum={true}
                                isInputSecure={true}
                                numInputs={6}
                                    separator={<span className="mx-1"></span>}
                                />
                            </div>
                            <div className="flex justify-around mt-20">
                                <button onClick={handleConfirm} className="bg-sky py-3 rounded-xl">
                                    <span className="font-bold text-white px-10">Confirm</span>
                                </button>
                                <button onClick={() => onCancel(false)} className="border bg-white border-violet-950 py-3 rounded-xl">
                                    <span className="font-bold text-violet-950 px-10">Cancel</span>
                                </button>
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