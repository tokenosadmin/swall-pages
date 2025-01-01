import { Drawer } from "vaul";
import { OtpInput } from 'reactjs-otp-input';
import { useEffect, useRef, useState } from "react";
import { decryptSymmetric } from "utils/crypto";

const InputRecoveryPinDrawer = ({recoveryOpen, onPinModelChange, existingKeys, onKeysChange}
    : {recoveryOpen: boolean, onPinModelChange: (open: boolean) => void , existingKeys: any, onKeysChange: (keys: any) => void}) => {
    const [existingPin, setExistingPin] = useState('');

    const otpInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        // Manually control focus if needed
        if (otpInputRef.current) {
          otpInputRef.current.blur(); // Ensure it is not focused on load
        }
      }, []);

    const onConfirm = async () => {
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
            //console.log('decryptedPrivateKey', decryptedPrivateKey)
            onKeysChange({
                pub: publicKey,
                priv: decryptedPrivateKey
            })
            onPinModelChange(false);
            setExistingPin('')
        } catch (error) {
            console.error("Decryption failed:", error);
            alert("Decryption failed. Please try again.");
        }
    }

    const onCancel = () => {
        setExistingPin('')
        onPinModelChange(false)
    }
    
    return (
        <Drawer.Root open={recoveryOpen} defaultOpen={false} dismissible={false}>
        <Drawer.Portal>
            <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
            <Drawer.Title className="text-white">Recovery PIN</Drawer.Title>
            <Drawer.Content className="bg-purpple rounded-t-[10px] h-[60%] fixed bottom-0 left-0 right-0"> 
                <div>
                    <div className="text-white text-xl font-bold font-default p-5">EnterYour Existing PIN</div>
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
                        <button onClick={onConfirm} className="bg-sky py-3 rounded-xl">
                            <span className="font-bold text-white px-10">Confirm</span>
                        </button>
                        <button onClick={onCancel} className="border bg-white border-violet-950 py-3 rounded-xl">
                            <span className="font-bold text-violet-950 px-10">Cancel</span>
                        </button>
                    </div>
                {/* {decryptedPrivateKey && <div className="text-white text-xl font-bold font-default p-5">{decryptedPrivateKey}</div>} */              }
                </div>

            </Drawer.Content>
        </Drawer.Portal>
    </Drawer.Root>
    )
}   


export default InputRecoveryPinDrawer;