import { MULTISIG_RETRIEVE_BY_MULTISIG_ADDRESS_API_ROUTE, NOSTR_CREATE_KV_API_ROUTE, PROFILE_CREATE_API_KV_ROUTE, PROFILE_CREATE_API_ROUTE } from "const";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { GetServerSideProps } from "next";
import { useRouter } from "next/router";
import { generatePrivateKey, getPublicKey } from "nostr-tools";
import OtpInput from 'react-otp-input';
import { useEffect, useState } from "react";
import * as RadioGroup from "@radix-ui/react-radio-group";
import { generateUniqueKey } from 'utils/crypto'
import { getNostrKV } from "client/nostr";
import { useAtom } from "jotai";
import { keysAtom, ravenAtom } from "atoms";



export const getServerSideProps: GetServerSideProps = async (context: any) => {
    //console.log('in profile create  ' + JSON.stringify(context.resolvedUrl))
    const { slug } = context.params as { slug: string };
    // let redirectTo = ''
    // if ( context.query.redirectTo ) {
    //   redirectTo = context.query.redirectTo as string
    //   console.log('in redirect redirectTo ' + redirectTo)
    // }
    
    let multisigAddress = slug
    let nostr = await getNostrKV(slug)
    if (!nostr) {
        return { 
            redirect: {
                destination: '/redirect?redirectTo=' + context.resolvedUrl,
                permanent: false,
            },
        }
    }
    return { props: { multisigAddress, nostr: nostr } };
}

export default withZkLoginSessionRequired( ({session, multisigAddress, nostr} : {session: any, multisigAddress: string, nostr: any}) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;

    const [recoveryMethods, setRecoveryMethods] = useState<any[]>([]);
    const [selectedMethod, setSelectedMethod] = useState<any>(null);
    const [decrypt, setDecrypt] = useState<boolean>(false);
    const [otp, setOtp] = useState<string>('');
    const [decryptedPrivateKey, setDecryptedPrivateKey] = useState<string>('');
    const [keys, setKeys] = useAtom(keysAtom);
    const [raven] = useAtom(ravenAtom);
    const router = useRouter();

    useEffect(() => {
        const fetchRecoveryMethods = async () => {
            try {
                // const response = await fetch(`/api/auth/recovery/${multisigAddress}`);
                const response = await fetch(`${MULTISIG_RETRIEVE_BY_MULTISIG_ADDRESS_API_ROUTE}`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ multisigAddress }),
                });
                if (!response.ok) {
                    throw new Error('Failed to fetch recovery methods');
                }
                const data = await response.json();
                setRecoveryMethods(data);
            } catch (error) {
                console.error('Error fetching recovery methods:', error);
                // Handle error (e.g., show error message to user)
            }
        };
        if (multisigAddress) {
            fetchRecoveryMethods();
        }
    }, [multisigAddress]);

    const createProfileKV = async (  multisigAddress: string, pubkey: string, profile: any ) => {
        const result = await fetch(`${PROFILE_CREATE_API_KV_ROUTE}`, {
            method: "POST",
            body: JSON.stringify({ multisigAddress, profile }),
            headers: {
              "Content-Type": "application/json",
            },
          });
          const data = await result.json();
          console.log('profile kv', data);
    }

    const onSubmit = async () => {
        //resetError()
        // const scheme = Joi.object({
        //     // fullName: Joi.string().required().messages({
        //     //     'any.required': 'full name is required'
        //     // }),
        //     // userName: Joi.string().required().messages({
        //     //     'any.required': 'username is required'
        //     // }),
        //     // email: Joi.string().email({tlds: {allow: ['com', 'net']}}).messages({
        //     //     'string.email': 'Invalid Email. must end with .com or .net'
        //     // }),
        //     // website: Joi.string().required().messages({
        //     //     'any.required': 'website is required'
        //     // }),
        //     // status: Joi.string().required().messages({
        //     //     'any.required': 'status is required'
        //     // }), 

        //     // bio: Joi.string().required().messages({
        //     //     'any.required': 'bio is required'
        //     // }),
        //     avatar: Joi.string().required().messages({
        //         'any.required': 'avatar is required'
        //     }),
        // })
        // const metadata = {fullName, userName, avatar}
        // const validation = scheme.validate(metadata);

        // if (validation.error) {
        //     console.log(validation.error)
        //     setError(validation.error.details[0].path[0].toString() || '');
        //     setErrorMessage(validation.error.details[0].message);
        //     return;
        // }
        let code = generateUniqueKey(7)
       // const metadata = {selectedMethod.name, userName, avatar}
        //console.log('in account ' + JSON.stringify(result))
        try {
           let event = await raven?.updateProfile({full_name: selectedMethod.name, email: selectedMethod.email, website: ''});
            //console.log('current address', user.wallet)
            let profile = {
                pubkey: multisigAddress,
                event_id: event?.id,
                multisig_address: multisigAddress,
                current_address: user.wallet || '',
                code: code,
                parent_code: '',
                full_name: selectedMethod.name,
                user_name: selectedMethod.email,
                email: selectedMethod.email,
                website: '',
                status: '',
                bio: '',
                avatar: '',
                joined: new Date(),
                created_at: new Date(),
                updated_at: new Date()
            }
            let reponse = await fetch(PROFILE_CREATE_API_ROUTE, {
                method: 'POST',
                headers: {
                'Content-Type': 'application/json',
                },
                body: JSON.stringify(profile),
            })
            let result = await reponse.json()
            await createProfileKV(multisigAddress, nostr.pub, profile)
            //window.location.href = '/profile/details'
            //router.push('/profile/details')
        } catch(err) {
            console.log(err)
        }

        //console.log('in account ' + JSON.stringify(profile))
        // Promise.all()
        //
        //window.location.href = '/profile/details'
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
    
      const decrypt2 = async () => {
        // console.log('encryptedPrivateKey', nostr.priv)
        // console.log('iv', nostr.iv)
        // console.log('otp', otp)
        // if (Number(decryptOtp) !== Number(otp)) {
        //     alert("Recovery PIN not correct");
        //     return;
        // }
        if (nostr && otp) {
            const key = Buffer.from(
                otp.padEnd(32, '0')
              ).toString('base64');
            try {
                const decryptedPrivateKey = await decryptSymmetric(nostr.priv, nostr.iv, key);
                setDecryptedPrivateKey(decryptedPrivateKey);
                setKeys({
                    priv: decryptedPrivateKey,
                    pub: nostr.pub
                })
            } catch (error) {
                console.error("Decryption failed:", error);
                alert("Decryption failed. Please try again.");
            }
        }
    }

    console.log('user', JSON.stringify(user.wallet))

    return (
        <div>
            <h1>Create Profile</h1>
            <RadioGroup.Root
                className="flex flex-col gap-2.5"
                defaultValue="default"
                aria-label="View density"
                value={selectedMethod}
                onValueChange={(value) => {
                    console.log('selected value', value)
                    setSelectedMethod(value)
                }}
		    >
                {recoveryMethods.length > 0 && recoveryMethods.map((method, index) => (
                    <div className="flex items-center">
                        <RadioGroup.Item
                            className="size-[25px] cursor-default rounded-full bg-white shadow-[0_2px_10px] shadow-blackA4 outline-none hover:bg-violet3 focus:shadow-[0_0_0_2px] focus:shadow-black"
                            value={method}
                            id="r1"
                        >
                            <RadioGroup.Indicator className="w-20 h-20" />
                        </RadioGroup.Item>
                        <label
                            className="pl-[15px] text-[15px] leading-none"
                            htmlFor="r1"
                        >
                            {index} {method.id} {method.provider} {method.email} {method.name}
                        </label>
                    </div>
                ))}


			{/* <div className="flex items-center">
				<RadioGroup.Item
					className="size-[25px] cursor-default rounded-full bg-white shadow-[0_2px_10px] shadow-blackA4 outline-none hover:bg-violet3 focus:shadow-[0_0_0_2px] focus:shadow-black"
					value="comfortable"
					id="r2"
				>
					<RadioGroup.Indicator className="relative flex size-full items-center justify-center after:block after:size-[11px] after:rounded-full after:bg-violet11" />
				</RadioGroup.Item>
				<label
					className="pl-[15px] text-[15px] leading-none"
					htmlFor="r2"
				>
					Comfortable
				</label>
			</div>
			<div className="flex items-center">
				<RadioGroup.Item
					className="size-[25px] cursor-default rounded-full bg-white shadow-[0_2px_10px] shadow-blackA4 outline-none hover:bg-violet3 focus:shadow-[0_0_0_2px] focus:shadow-black"
					value="compact"
					id="r3"
				>
					<RadioGroup.Indicator className="relative flex size-full items-center justify-center after:block after:size-[11px] after:rounded-full after:bg-violet11" />
				</RadioGroup.Item>
				<label
					className="pl-[15px] text-[15px] leading-none"
					htmlFor="r3"
				>
					Compact
				</label>
			</div> */}
		</RadioGroup.Root>
        {decrypt ?  
            <div>
                <h3>Recovery PIN: </h3>
                <OtpInput
                    value={otp}
                    onChange={(otp) => setOtp(otp)}
                    numInputs={6}
                    renderSeparator={<span>-</span>}
                    renderInput={(props) => <input {...props} />}
                /> 
                <button onClick={decrypt2}>Get Keys</button>
            </div> 
            : 
            <div>
                <button onClick={() => setDecrypt(true)}>Create</button>
            </div>
        }
        {/* <button onClick={onSubmit}>Create</button> */}
        {decryptedPrivateKey && <div>
            <h3>Decrypted Private Key: {decryptedPrivateKey}</h3>
            <button onClick={onSubmit}>Confirm</button>
        </div>}
        </div>
    )
})