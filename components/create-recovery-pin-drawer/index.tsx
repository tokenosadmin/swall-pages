import { Drawer } from "vaul";
import { OtpInput } from 'reactjs-otp-input';
import { useEffect, useState } from "react";
import { LockClosedIcon } from "@heroicons/react/24/outline";
import { encryptSymmetric } from "utils/crypto";
import { NOSTR_CREATE_KV_API_ROUTE } from "const";


const CreateRecoveryPinDrawer = ({optOpen, onOptOpenChange, multisigAddress, publicKey,
    privateKey, onOtpChange, onDoubleOtpChange, onEncryptedPrivateKey, onIv}: 
    {optOpen: boolean, onOptOpenChange: (open: boolean) => void, multisigAddress: string, 
        publicKey: string, privateKey: string, onOtpChange: (otp: string) => void, 
        onDoubleOtpChange: (doubleOtp: string) => void, onEncryptedPrivateKey: (encryptedPrivateKey: string) => void, 
        onIv: (iv: string) => void }) => {
    
    const [otp, setOtp] = useState('');
    const [doubleOtp, setDoubleOtp] = useState('');

    useEffect(() => {
        setOtp('')
        setDoubleOtp('')
    }, [])

    const handleOtpOpenChange = (open: boolean) => {
        setOtp('')
        setDoubleOtp('')
        onOptOpenChange(open)
    }

    const handleOtpChange = (otp: string) => {
        setOtp(otp)
        //onOtpChange(otp)
    }

    const handleDoubleOtpChange = (doubleOtp: string) => {
        setDoubleOtp(doubleOtp)
        //onDoubleOtpChange(doubleOtp)
    }

    const encypt = async () => {
        if (Number(doubleOtp) !== Number(otp)) {
            alert("Double OTP does not match");
            return;
        }
        let encryptedPrivateKey = ''
        let ivOutput = ''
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
                let {ciphertext, iv} = await encryptSymmetric(privateKey, keyString);
                // setEncryptedPrivateKey(ciphertext);
                // setIv(iv);
                console.log('iv ', iv)
                encryptedPrivateKey = ciphertext
                ivOutput = iv
            } catch (error) {
                console.error("Encryption failed:", error);
                alert("Encryption failed. Please try again.");
                return;
            }
        } else {
            alert("Please generate a private key and enter a 6-digit recovery PIN first.");
        }
        //await createNostr(encryptedPrivateKey, publicKey, ivOutput);
        onOptOpenChange(false)
        onOtpChange(otp)
        onDoubleOtpChange(doubleOtp)
        setOtp('')
        setDoubleOtp('')
    }

    // const createNostr = async (encryptedPrivateKey: string, publicKey: string, iv: string) => {
    //     console.log('encryptedPrivateKey', encryptedPrivateKey)
    //     console.log('publicKey', publicKey)
    //     console.log('iv', iv)
    //     if (!encryptedPrivateKey || !publicKey || !iv) {
    //         alert("Please encrypt your private key first.");
    //         return;
    //     }
    //     if (!otp || otp.length !== 6) {
    //         alert("Please enter a 6-digit recovery PIN.");
    //         return;
    //     }
    //     if (!doubleOtp || doubleOtp.length !== 6) {
    //         alert("Please re-enter your 6-digit recovery PIN.");
    //         return;
    //     }
    //     onEncryptedPrivateKey(encryptedPrivateKey)
    //     onIv(iv)
    //     //await createNostrKV(multisigAddress, {priv: encryptedPrivateKey, pub: publicKey, iv: iv})
    // }

    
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
    
    return (
        <Drawer.Root open={optOpen} defaultOpen={false}>
        {/* <Drawer.Trigger>
            <div className="flex justify-around">
                <div onClick={() => onOptOpenChange(true)} className="h-8 w-8 rounded-full bg-sky flex justify-center items-center">
                    <LockClosedIcon className="w-5 h-5 text-white"/>
                </div>
            </div>
        </Drawer.Trigger> */}
        <Drawer.Portal>
            <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
            <Drawer.Title className="text-white">Recovery PIN</Drawer.Title>
            <Drawer.Content className="bg-purpple rounded-t-[10px] h-[80%] fixed bottom-0 left-0 right-0">
                <div className="text-white text-xl font-bold font-default p-5">Create Your 6-Digit Pin</div>
                <div className="text-white text-sm font-normal font-default px-5 mt-2 break-words">This PIN will be required to safeguard your private key and keep your interactions secure.</div>
                <div className="text-yellow text-sm font-normal font-default px-5 mt-2">Enter your new PIN to continue.</div>
                <div className="flex justify-center mt-4">
                    {/* <OtpInput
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
                    /> */}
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
                        onChange={(otp) => handleOtpChange(otp)}
                        shouldAutoFocus={false}
                        isInputNum={true}
                        isInputSecure={true}
                        numInputs={6}
                        separator={<span className="mx-1"></span>}
                    />
                </div>
                <div className="text-yellow text-sm font-normal font-default px-5 mt-2">Confirm your PIN</div>
                <div className="flex justify-center mt-4">
                    {/* <OtpInput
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
                    /> */}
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
                        onChange={(doubleOtp) => handleDoubleOtpChange(doubleOtp)}
                        shouldAutoFocus={false}
                        isInputNum={true}
                        isInputSecure={true}
                        numInputs={6}
                        separator={<span className="mx-1"></span>}
                    /> 
                </div>

                <div className="flex justify-around mt-20">
                    <button onClick={encypt} className="bg-sky py-3 rounded-xl">
                        <span className="font-bold text-white px-10">Confirm</span>
                    </button>
                    <button onClick={() => handleOtpOpenChange(false)} className="border bg-white border-violet-950 py-3 rounded-xl">
                        <span className="font-bold text-violet-950 px-10">Cancel</span>
                    </button>
                </div>
            </Drawer.Content>
        </Drawer.Portal>
    </Drawer.Root>
    )
}

export default CreateRecoveryPinDrawer