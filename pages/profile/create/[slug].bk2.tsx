import { useAtom } from "jotai";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { keysAtom, profileAtom, ravenAtom } from "atoms";
import { ChatBubbleLeftEllipsisIcon, ChevronRightIcon, EyeIcon, 
    EyeSlashIcon, KeyIcon, PencilSquareIcon, PlusCircleIcon, 
    QrCodeIcon, ShareIcon, UsersIcon, ClipboardDocumentIcon } from "@heroicons/react/24/outline";
import BottomNav from "components/nav/BottomNav";
import * as Toast from '@radix-ui/react-toast';
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { nip19 } from "nostr-tools";
import axios from "axios";
import { truncateMiddle } from "utils/truncate";
import { Drawer } from "vaul";
import OtpInput from 'react-otp-input';
import Image from 'next/image'
import { GetServerSideProps } from "next";
import { getNostrKV } from "client/nostr";
import { DEFAULT_AVATAR, PROFILE_CREATE_API_KV_ROUTE, PROFILE_CREATE_API_ROUTE, PROFILE_CREATE_ROUTE, RECOVERY_MAIN_RETRIEVE_KV_API_ROUTE } from "const";
import { generateUniqueKey } from "utils/crypto";
import { createProfileKV, fetchPost, getMainKV, getProfileKV } from "client";
import MyPostsGallery from "components/posts-gallery";


export const getServerSideProps: GetServerSideProps = async (context: any) => {
    //console.log('in profile create  ' + JSON.stringify(context.resolvedUrl))
    const { slug } = context.params as { slug: string };
    // let redirectTo = ''
    // if ( context.query.redirectTo ) {
    //   redirectTo = context.query.redirectTo as string
    //   console.log('in redirect redirectTo ' + redirectTo)
    // }

    let newProfile = ''
    if ( context.query.newProfile ) {
        newProfile = context.query.newProfile as string
        console.log('in newProfile ' + newProfile)
    }
    
    let multisigAddress = slug
    let nostr = await getNostrKV(slug)
    let existingProfile = await getProfileKV(multisigAddress, nostr.pub) || null

    //console.log('in profile create existingProfile', existingProfile)
    let mainRes = await getMainKV(multisigAddress)
    let existingMain = null
    if (mainRes) {
        existingMain = mainRes
    }
    
    // if (!nostr) {
    //     return { 
    //         redirect: {
    //             destination: '/redirect?redirectTo=' + context.resolvedUrl,
    //             permanent: false,
    //         },
    //     }
    // }
    return { props: { multisigAddress, nostr: nostr, newProfile: newProfile, 
        existingProfile: existingProfile, existingMain: existingMain } };
}

export default withZkLoginSessionRequired( ({session, multisigAddress, nostr, newProfile, existingProfile, existingMain} 
    : {session: any, multisigAddress: string, nostr: any, newProfile: string, existingProfile: any, existingMain: any}) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const [profile, setProfile] = useAtom(profileAtom);
    const [recoveryMethods, setRecoveryMethods] = useState<any[]>([]);
    //const [selectedMethod, setSelectedMethod] = useState<any>(null);
   // const [decrypt, setDecrypt] = useState<boolean>(false);
    const [otp, setOtp] = useState<string>('');
    const [decryptedPrivateKey, setDecryptedPrivateKey] = useState<string>('');
    const [otpPopup, setOtpPopup] = useState<boolean>(false);
    const [main, setMain] = useState<any>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [keys, setKeys] = useAtom(keysAtom);
    const [raven] = useAtom(ravenAtom);
    const router = useRouter();

    // useEffect(() => {
    //     const fetchRecoveryMethods = async () => {
    //         try {
    //             // const response = await fetch(`/api/auth/recovery/${multisigAddress}`);
    //             const response = await fetch(`${MULTISIG_RETRIEVE_BY_MULTISIG_ADDRESS_API_ROUTE}`, {
    //                 method: 'POST',
    //                 headers: {
    //                     'Content-Type': 'application/json',
    //                 },
    //                 body: JSON.stringify({ multisigAddress }),
    //             });
    //             if (!response.ok) {
    //                 throw new Error('Failed to fetch recovery methods');
    //             }
    //             const data = await response.json();
    //             setRecoveryMethods(data);
    //         } catch (error) {
    //             console.error('Error fetching recovery methods:', error);
    //             // Handle error (e.g., show error message to user)
    //         }
    //     };
    //     if (multisigAddress) {
    //         fetchRecoveryMethods();
    //     }
    // }, [multisigAddress]);


    useEffect(() => {
        const createProfile = async () => {
            setLoading(true)
            //const storedMain = window.sessionStorage.getItem(MAIN_SUFFIX);
            const redirectURL = window.location.origin + PROFILE_CREATE_ROUTE + '/' + multisigAddress
            // let mainRes = await fetchPost(RECOVERY_MAIN_RETRIEVE_KV_API_ROUTE, {current_address: multisigAddress})
            console.log('existingMain', existingMain)
            if (existingMain) {
                setMain(existingMain)
            }
            if (newProfile && !existingProfile) {
                let code = generateUniqueKey(7)
                try {
                    let keysString = window.sessionStorage.getItem('keys')
                    let keysSession = JSON.parse(keysString as string)
                    if (!keysSession || !keys) {
                        setOtpPopup(true)
                        return
                    }
                    let event = await raven?.updateProfile({full_name: existingMain?.name, email: existingMain?.email, website: ''});
                    console.log('event', JSON.stringify(event))
                    let profile = {
                            pubkey: keys.pub || nostr.pub,
                            event_id: event?.id,
                            multisig_address: multisigAddress,
                            current_address: user.wallet || '',
                            code: code,
                            parent_code: '',
                            full_name: existingMain.name || 'Default User',
                            user_name: existingMain.email || 'Username',
                            email: existingMain?.email || 'Default Email',
                            website: 'wwww.mywebsite.com',
                            status: 'Never Give Up',
                            bio: 'Add a short description about yourself to let others know more about you.',
                            avatar: existingMain?.picture || DEFAULT_AVATAR,
                            joined: new Date(),
                            created_at: new Date(),
                            updated_at: new Date()
                    }
                    // let reponse = await fetch(PROFILE_CREATE_API_ROUTE, {
                    //         method: 'POST',
                    //         headers: {
                    //         'Content-Type': 'application/json',
                    //         },
                    //         body: JSON.stringify(profile),
                    // })
                    // let result = await reponse.json()
                    await fetchPost(PROFILE_CREATE_API_ROUTE, JSON.stringify(profile))
                    await createProfileKV(multisigAddress, nostr.pub, profile)
                } catch(err) {
                    console.log(err)
                }
                //router.push(redirectURL, undefined, { shallow: true })
            }
            let profileRes = await getProfileKV(multisigAddress, nostr.pub)
            //console.log('profileRes', profileRes)
            if (profileRes) {
                setProfile(profileRes)
            }
            setLoading(false)
            
            router.replace(redirectURL, undefined, { shallow: true })
        }
        createProfile()
    }, [user, newProfile])

    // const createProfileKV = async (  multisigAddress: string, profile: any ) => {
    //     const result = await fetch(`${PROFILE_CREATE_API_KV_ROUTE}`, {
    //         method: "POST",
    //         body: JSON.stringify({ multisigAddress, profile }),
    //         headers: {
    //           "Content-Type": "application/json",
    //         },
    //       });
    //       const data = await result.json();
    //       console.log('profile kv', data);
    //       return data
    // }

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
            let event = await raven?.updateProfile({full_name: profile?.full_name, email: profile?.email, website: ''});
            //console.log('current address', user.wallet)
            let newProfile = {
                pubkey: multisigAddress,
                event_id: event?.id,
                multisig_address: multisigAddress,
                current_address: user.wallet || '',
                code: code,
                parent_code: '',
                full_name: main?.name,
                user_name: main?.email,
                email: main?.email,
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
                body: JSON.stringify(newProfile),
            })
            let result = await reponse.json()
            await createProfileKV(multisigAddress, nostr.pub, newProfile)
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
    
    const decrypt = async () => {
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
                window.sessionStorage.setItem('keys', JSON.stringify({priv: decryptedPrivateKey, pub: nostr.pub}))
            } catch (error) {
                console.error("Decryption failed:", error);
                alert("Decryption failed. Please try again.");
            }
            setOtpPopup(false)
            window.location.reload()
        }
    }

    if (otpPopup) {
        return (
            <Drawer.Root open={otpPopup} onOpenChange={setOtpPopup} dismissible={false}>
            {/* <Drawer.Trigger className="w-full">
                <div className="flex justify-around mt-20">
                    <button onClick={() => setSecondOptOpen(true)} className="bg-sky py-3 rounded-xl">
                        <span className="font-bold text-white px-10">Continue</span>
                    </button>
                </div>
            </Drawer.Trigger> */}
            <Drawer.Portal>
                <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
                <Drawer.Title className="text-white">Decrypt Private Key</Drawer.Title>
                <Drawer.Content className="bg-purpple rounded-t-[10px] h-[60%] fixed bottom-0 left-0 right-0">
                <div className="text-white text-xl font-bold font-default p-5">Input Your 6-Digit Pin</div>
                {/* <div className="text-white text-sm font-normal font-default px-5 mt-2 break-words">Your PIN cannot be recovered if forgotten. However, you can reset it anytime in the settings. Please ensure you remember your new PIN for future use.</div>
                <div className="text-yellow text-sm font-normal font-default px-5 mt-2">Re-enter your PIN to confirm.</div> */}
                <div className="text-white text-sm font-normal font-default px-5 mt-2">KeyGuard PIN</div>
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
                        inputType='number'
                        value={otp}
                        onChange={setOtp}
                        numInputs={6}
                        renderSeparator={<span className="mx-1"></span>}
                        renderInput={(props) => <input {...props}/>}
                    />
                </div>
                <div className="flex justify-around mt-20">
                    <button onClick={decrypt} className="bg-sky py-3 rounded-xl">
                        <span className="font-bold text-white px-10">Confirm</span>
                    </button>
                </div>
                {decryptedPrivateKey && <div>Decrypted Private Key: {decryptedPrivateKey}</div>}
                </Drawer.Content>
            </Drawer.Portal>
        </Drawer.Root>
        )
    }

    if (loading) {
        return <div>Loading...</div>
    }

    return (
    <div className="w-screen h-screen relative overflow-auto">
        {/* {JSON.stringify(profile)} */}
        <div className="h-fit bg-purpple">
            <div className="flex justify-between">
                <div className="text-center text-white text-lg font-bold font-default leading-snug pt-2 w-full relative">
                    Profile
                    {/* <PencilSquareIcon className="text-white absolute bottom-0 right-10"/> */}
                    <div onClick={() => window.location.href='/profile/edit'} className="text-white absolute top-2 right-3">
                        <PencilSquareIcon className="w-6 h-6"></PencilSquareIcon>
                    </div>
                </div>
            </div>
            <div className="flex flex-col justify-center items-center gap-y-2">
                <div className="w-20 h-20 rounded-full bg-gray-200 mt-4">
                    {main ? <Image src={main.picture} width={500} height={500}  className="rounded-full" alt="profile"/> 
                        : 
                    <Image src='https://abs.twimg.com/sticky/default_profile_images/default_profile.png' width={500} height={500}  className="rounded-full" alt="profile"/>
                    }
                </div>
                <div onClick={() => window.location.href='/profile/qr'} className="flex items-center">
                    <span className="w-7 h-7 text-yellow"><QrCodeIcon/></span>
                </div>
                <div className="text-center text-yellow text-xl font-bold font-default">{profile?.full_name}</div>
                <div className="text-center text-yellow text-xs font-normal font-default">{profile?.status}</div>
                <div className="text-center text-yellow text-xs font-normal font-default">{profile?.website}</div>
                <div className="text-center text-yellow text-xs font-normal font-default">Joined Nostr {profile?.joined}</div>
                <div className="w-screen px-4 flex justify-evenly items-center my-5">
                    <div className="flex flex-col items-center">
                        <div className="bg-sky rounded-full h-10 w-10 flex justify-center items-center">
                            <ChatBubbleLeftEllipsisIcon className="h-6 w-6 text-white"/>
                        </div>
                        <div className="text-white text-xs font-normal font-default">Lest's chat</div>
                    </div>
                    <div onClick={() => router.push('/channel/explore')} className="group flex flex-col items-center">
                        <div className="bg-sky group-hover:bg-amber-400 rounded-full h-10 w-10 flex justify-center items-center">
                            <UsersIcon className="h-6 w-6 text-white"/>
                        </div>
                        <div className="text-white group-hover:text-amber-400 text-xs font-normal font-default">Explore Channels</div>
                    </div>
                    <div onClick={() => router.push('/channel/create')} className="flex flex-col items-center">
                        <div className="bg-sky rounded-full h-10 w-10 flex items-center justify-center">
                            <PlusCircleIcon className="h-6 w-6 text-white"/>
                        </div>
                        <div className="text-white text-xs font-normal font-default">Add Channel</div>
                    </div>
                    <div onClick={() => window.location.href='/profile/invite'} className="flex flex-col items-center">
                        <div className="bg-sky rounded-full h-10 w-10 flex justify-center items-center">
                            <ShareIcon className="h-6 w-6 text-white"/>
                        </div>
                        <div className="text-white text-xs font-normal font-default">Invite Friends</div>
                    </div>
                </div>
            </div>
        </div>
        <div className="h-auto bg-white w-screen px-4">
            <div className="text-purpple text-base font-bold font-default">About Me</div>
            <div className="text-sky text-sm font-normal font-default h-24">
                {/* {profile.bio} */}
            </div>
            <div className="flex justify-between">
                <div className="text-purpple text-base font-bold font-default">My Posts</div>
                <div onClick={() => router.push('/channel/mychannels')} className="flex group items-center">
                    <div className="text-sky text-sm font-default group-hover:text-blue-500">View All</div>
                    <div className="text-sky text-sm font-default flex items-center  group-hover:text-blue-500">
                        <ChevronRightIcon className='w-4 h-4 text-sky'/>
                    </div>
                </div>
            </div>
            <MyPostsGallery multisigAddress={multisigAddress}/>
        </div>
        <BottomNav index={3} user={user}/>
    </div>
    )
})