import { Drawer } from "vaul";
import { OtpInput } from 'reactjs-otp-input';
import { useEffect, useRef, useState } from "react";
import { encryptSymmetric } from "utils/crypto";
import ShortPrimaryButton from "../ui/short-primary-button";
import ShortSecondaryButton from "../ui/short-secondary-button";
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSeparator,
    InputOTPSlot,
  } from "components/ui/input-otp"
import { REGEXP_ONLY_DIGITS } from "input-otp"


const CreateRecoveryPinDrawer = ({optOpen, onOptOpenChange,
    privateKey, onOtpChange, onDoubleOtpChange, onEncryptedPrivateKey, onIv, onErrorChange}: 
    {optOpen: boolean, onOptOpenChange: (open: boolean) => void, privateKey: string, onOtpChange: (otp: string) => void, 
        onDoubleOtpChange: (doubleOtp: string) => void, onEncryptedPrivateKey: (encryptedPrivateKey: string) => void, 
        onIv: (iv: string) => void, onErrorChange: (error: string | null) => void }) => {
    
    const [otp, setOtp] = useState('');
    const [doubleOtp, setDoubleOtp] = useState('');
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setOtp('')
        setDoubleOtp('')
        setError(null)
    }, [])

    const handleOtpOpenChange = (open: boolean) => {
        setOtp('')
        setDoubleOtp('')
        setError(null)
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

    const encrypt = async () => {
        if (Number(doubleOtp) !== Number(otp)) {
            setError("Double OTP does not match");
            return;
        }
        let encryptedPrivateKey = ''
        let ivOutput = ''
        if (privateKey && otp) {
            if (otp.length !== 6) {
                setError("Please enter a 6-digit recovery PIN.");
                return;
            }
            const key =  new TextEncoder().encode(otp.padEnd(32, '0'))
            const keyString = Buffer.from(key).toString('base64');
            try {
                let {ciphertext, iv} = await encryptSymmetric(privateKey, keyString);
                onEncryptedPrivateKey(ciphertext)
                onIv(iv)
               // console.log('iv ', iv)
                encryptedPrivateKey = ciphertext
                ivOutput = iv
            } catch (error) {
                console.error("Encryption failed:", error);
                setError("Encryption failed. Please try again.");
                return;
            }
        } else {
            setError("Please generate a private key and enter a 6-digit recovery PIN first.");
        }
        onOptOpenChange(false)
        onOtpChange(otp)
        onDoubleOtpChange(doubleOtp)
        setOtp('')
        setDoubleOtp('')
        setError(null)
        onErrorChange(null)
    }

    
    return (
        <Drawer.Root open={optOpen} defaultOpen={false}>
        <Drawer.Portal>
            <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
            <Drawer.Title className="text-white">Recovery PIN</Drawer.Title>
            <Drawer.Content className="bg-purpple rounded-t-[10px] h-[60%] fixed bottom-0 left-0 right-0">
                <div className="text-white text-xl font-bold font-default p-5">Create Your 6-Digit Pin</div>
                <div className="text-white text-sm font-normal font-default px-5 mt-2 break-words">This PIN will be required to safeguard your private key and keep your interactions secure.</div>
                <div className="text-yellow text-sm font-normal font-default px-5 mt-2">Enter your new PIN to continue.</div>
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
                        value={otp}
                        onChange={(otp) => handleOtpChange(otp)}
                        // shouldAutoFocus={false}
                        isInputNum={true}
                        isInputSecure={true}
                        numInputs={6}
                        separator={<span className="mx-1"></span>}
                    />
                </div> */}
                    <div className="flex justify-center mt-4 gap-x-2">
                        <InputOTP maxLength={6} value={otp} pattern={REGEXP_ONLY_DIGITS}
                        onChange={(value) => setOtp(value)}>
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
                <div className="text-yellow text-sm font-normal font-default px-5 mt-2">Confirm your PIN</div>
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
                        value={doubleOtp}
                        onChange={(doubleOtp) => handleDoubleOtpChange(doubleOtp)}
                        isInputNum={true}
                        // shouldAutoFocus={false}
                        isInputSecure={true}
                        numInputs={6}
                        separator={<span className="mx-1"></span>}
                    /> 
                </div> */}
                    <div className="flex justify-center mt-4 gap-x-2">
                        <InputOTP maxLength={6} value={doubleOtp} pattern={REGEXP_ONLY_DIGITS}
                        onChange={(value) => setDoubleOtp(value)}>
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
                {error && (
                    <div className="text-red-500 text-center text-sm font-normal font-default mt-2">{error}</div>
                )}
                {/* <div className="flex justify-around mt-20">
                    <button onClick={encypt} className="bg-sky py-3 rounded-xl">
                        <span className="font-bold text-white px-10">Confirm</span>
                    </button>
                    <button onClick={() => handleOtpOpenChange(false)} className="border bg-white border-violet-950 py-3 rounded-xl">
                        <span className="font-bold text-violet-950 px-10">Cancel</span>
                    </button>
                </div> */}
                <div className='flex justify-center w-full mt-5 gap-x-4'>
                    <ShortPrimaryButton onClick={encrypt}>
                        <div className="text-center text-white">Confirm</div>
                    </ShortPrimaryButton>
                    <ShortSecondaryButton onClick={() => handleOtpOpenChange(false)}>
                        <div className="text-center text-violet-950">Cancel</div>
                    </ShortSecondaryButton>
                </div>
            </Drawer.Content>
        </Drawer.Portal>
    </Drawer.Root>
    )
}

export default CreateRecoveryPinDrawer