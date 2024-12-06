import { Drawer } from "vaul";
import { OtpInput } from 'reactjs-otp-input';
import { useState } from "react";

const RecoveryPinDrawer = ({recoveryOpen, onConfirm, onCancel, existingPin, setExistingPin}
    : {recoveryOpen: boolean, onConfirm: (existingPin: string) => void, onCancel: () => void, existingPin: string, setExistingPin: (existingPin: string) => void}) => {
    //  const [existingPin, setExistingPin] = useState('');
    // const [decryptedPrivateKey, setDecryptedPrivateKey] = useState('');
    
    return (
        <Drawer.Root open={recoveryOpen} defaultOpen={false} dismissible={false}>
        <Drawer.Portal>
            <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
            <Drawer.Title className="text-white">Recovery PIN</Drawer.Title>
            <Drawer.Content className="bg-purpple rounded-t-[10px] h-[60%] fixed bottom-0 left-0 right-0"> 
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
                        <button onClick={() => onConfirm(existingPin)} className="bg-sky py-3 rounded-xl">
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


export default RecoveryPinDrawer;