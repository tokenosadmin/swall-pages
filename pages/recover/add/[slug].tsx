import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { MultiSigPublicKey } from '@mysten/sui/multisig';
import {PublicKey } from '@mysten/sui/cryptography';
import { toZkLoginPublicIdentifier } from '@mysten/sui/zklogin';
import { AUTH_IDENTIFIER, EMAIL1_SUFFIX, EMAIL2_SUFFIX, MAIN_CHANGE_IDENTIFIER, MAIN_SUFFIX, 
    MULTISIG_CREATE_KV_ROUTE, MULTISIG_MUTATE_API_ROUTE, NEW_EMAIL1_IDENTIFIER,  NEW_EMAIL2_IDENTIFIER, 
    NEW_PASSKEY_IDENTIFIER, 
    PASSKEY_CREATE_ROUTE, RECOVERY_CREATE_ROUTE, RECOVERY_EMAIL1_CREATE_KV_API_ROUTE, 
    RECOVERY_EMAIL1_MUTATE_API_ROUTE, RECOVERY_EMAIL1_REMOVE_KV_API_ROUTE, 
    RECOVERY_EMAIL1_RETRIEVE_KV_API_ROUTE, RECOVERY_EMAIL2_CREATE_KV_API_ROUTE, 
    RECOVERY_EMAIL2_MUTATE_API_ROUTE, 
    RECOVERY_EMAIL2_REMOVE_KV_API_ROUTE, RECOVERY_EMAIL2_RETRIEVE_KV_API_ROUTE, 
    RECOVERY_MAIN_CREATE_KV_API_ROUTE, RECOVERY_MAIN_MUTATE_API_ROUTE, RECOVERY_MAIN_REMOVE_KV_API_ROUTE,
    RECOVERY_PRE_PROFILE_CREATE_KV_API_ROUTE, } from "const";
import { GetServerSideProps } from "next";
import { getMultisigKV } from "client/multisig";
import * as Separator from "@radix-ui/react-separator";
import { CheckCircleIcon, EllipsisHorizontalCircleIcon, MinusCircleIcon, PlusCircleIcon, XCircleIcon } from "@heroicons/react/24/outline";
import { fetchPost, getEmail1KV, getEmail2KV, getAddressMainKV, getExistingEmail1KV, getExistingMainKV, getExistingEmail2KV } from "client";
import { Drawer } from "vaul";
import DeleteEmail1Drawer from "components/delete-email1-drawer";
import Loading from "components/loading";
import { LoadingDots } from "components/icons";

export const getServerSideProps: GetServerSideProps = async (context: any) => {
    const { slug } = context.params as { slug: string };
    let wallet = slug
    let addressMultisigExists = null
    const multisigResponse = await getMultisigKV(slug)
    if (multisigResponse) {
        addressMultisigExists = multisigResponse
    }
    let addressMainExists = null
    const mainChcekResponse  = await getAddressMainKV(slug)
    if (mainChcekResponse) {
        addressMainExists = mainChcekResponse
    }
    let addressEmail1Exists = null
    const email1CheckResponse = await getEmail1KV(slug)
    if (email1CheckResponse) {
        addressEmail1Exists = email1CheckResponse
    }
    let addressEmail2Exists = null
    const email2CheckResponse = await getEmail2KV(slug)
    if (email2CheckResponse) {
        addressEmail2Exists = email2CheckResponse
    }
    let existingMain = null
    const mainRes = await getExistingMainKV(slug)
    if (mainRes) {
        existingMain = mainRes
    }

    let existingEmail1 = null
    const email1Res = await getExistingEmail1KV(slug)
    if (email1Res) {
        existingEmail1 = email1Res
    }
    let existingEmail2 = null
    const email2Res = await getExistingEmail2KV(slug)
    if (email2Res) {
        existingEmail2 = email2Res
    }

    return { props: { addressMultisigExists: addressMultisigExists, addressMainExists: addressMainExists, 
        addressEmail1Exists: addressEmail1Exists, addressEmail2Exists: addressEmail2Exists,
        existingMain: existingMain, existingEmail1: existingEmail1, existingEmail2: existingEmail2 }};
}

export default withZkLoginSessionRequired( (
    {session, addressMultisigExists, addressMainExists, addressEmail1Exists, addressEmail2Exists,
        existingMain, existingEmail1, existingEmail2} 
    : {session: any, addressMultisigExists: any, addressMainExists: any, addressEmail1Exists: any, addressEmail2Exists: any,
        existingMain: any, existingEmail1: any, existingEmail2: any }) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const [identifiers, setIdentifiers] = useState<any[]>([]);
    const [msAddress, setMsAddress] = useState<string>('');
    const [duplicate, setDuplicate] = useState<any>(null);
    const [used, setUsed] = useState<any>(null);
    const [main, setMain] = useState<any>(null);
    const [email1, setEmail1] = useState<any>(null);
    const [email2, setEmail2] = useState<any>(null);
    const router = useRouter();
    const [email1Delete, setEmail1Delete] = useState<boolean>(false);
    const [email2Delete, setEmail2Delete] = useState<boolean>(false);
    const [mainError, setMainError] = useState<any>(null);
    const [email1Error, setEmail1Error] = useState<any>(null);
    const [email2Error, setEmail2Error] = useState<any>(null);
    const [isCreating, setIsCreating] = useState<boolean>(false);
    const email1new: boolean = router.query[NEW_EMAIL1_IDENTIFIER] ? true : false
    const email2new: boolean = router.query[NEW_EMAIL2_IDENTIFIER] ? true : false
    const mainChange: boolean = router.query[MAIN_CHANGE_IDENTIFIER] ? true : false
    const mainnew: boolean = router.query[AUTH_IDENTIFIER] ? true : false
    const redirect = router.query.redirectTo
    const asPath = router.asPath

    useEffect(() => {
        const addMain = async () => {
            if (user.wallet) {
                console.log('in addMain ' +JSON.stringify(addressMainExists))
                let redirectURL = ''
                if (redirect && redirect.length > 0 && redirect !== asPath) {
                    redirectURL = window.location.origin + `${RECOVERY_CREATE_ROUTE}/${user.wallet}?redirectTo=${redirect}`
                } else {
                    redirectURL = window.location.origin + `${RECOVERY_CREATE_ROUTE}/${user.wallet}`
                }
                //console.log('addressMainExists', addressMainExists)
                if (addressMainExists) {
                    setMain(addressMainExists)
                }
                //console.log('mainnew', mainnew)
               // console.log('existingMain', JSON.stringify(existingMain))
                if (mainnew && existingMain.length === 0) {
                    if (addressMultisigExists) {
                        setUsed(addressMultisigExists);
                        // remove URL newIdentifier param
                        window.location.replace(redirectURL)
                        return
                    }
                    if (addressEmail1Exists || addressEmail2Exists) {
                        setDuplicate(true);
                        //console.log('email1Check', email1Check)
                        router.push(redirectURL, undefined, { shallow: true })
                        return
                    }
                    window.sessionStorage.removeItem(MAIN_SUFFIX)
                    let removeResult = await fetchPost(RECOVERY_MAIN_REMOVE_KV_API_ROUTE, {})
                    //console.log('removeResult', removeResult)
                    const newrecord = {
                        provider: user.oidProvider,
                        identifier: user.identifier,
                        addressSeed: user.addressSeed,
                        iss: user.iss,
                        aud: user.id.aud,
                        keyClaimName: user.id.keyClaimName,
                        keyClaimValue: user.id.keyClaimValue,
                        address: user.wallet,
                        email: user.email,
                        picture: user.picture,
                        name: user.name,
                        key: `${user.wallet}:${MAIN_SUFFIX}`,
                    };
                    // await createRecoveryKV({current_address: user.wallet, recovery: newrecord})
                    let createResult = await fetchPost(RECOVERY_MAIN_CREATE_KV_API_ROUTE, {current_address: user.wallet, newrecord: newrecord})
                    //console.log('createResult', createResult)
                    window.sessionStorage.setItem(MAIN_SUFFIX, JSON.stringify(newrecord))
                    // router.replace(redirectURL, undefined, { shallow: true })
                    //window.location.replace(redirectURL)
                }
                const retrieveResult = window.sessionStorage.getItem(MAIN_SUFFIX)
                //console.log('get main', retrieveResult)
                if (retrieveResult) {
                    let main = JSON.parse(retrieveResult)
                    setMain(main)
                }
                router.replace(redirectURL, undefined, { shallow: true })
            }
        }
        addMain()
    }, [user.wallet, mainnew])

    useEffect(() => {
        const changeMain = async () => {
            if (user.wallet) {
                let redirectURL = ''
                if (redirect && redirect.length > 0 && redirect !== asPath) {
                    redirectURL = window.location.origin + `${RECOVERY_CREATE_ROUTE}/${user.wallet}?redirectTo=${redirect}`
                } else {
                    redirectURL = window.location.origin + `${RECOVERY_CREATE_ROUTE}/${user.wallet}`
                }
                if (mainChange && !addressMainExists) {
                    if (addressMultisigExists) {
                        setUsed(addressMultisigExists);
                        //console.log('multisigCheck', JSON.stringify(existingMultisig))
                        router.push(redirectURL, undefined, { shallow: true })
                        return
                    }
                    if (addressEmail1Exists || addressEmail2Exists) {
                        setDuplicate(true);
                        //console.log('email1Check', email1Check)
                        router.push(redirectURL, undefined, { shallow: true })
                        return
                    }
                    window.sessionStorage.removeItem(MAIN_SUFFIX)
                    let removeResult = await fetchPost(RECOVERY_MAIN_REMOVE_KV_API_ROUTE, {})
                    //console.log('removeResult', removeResult)
                    const newrecord = {
                        provider: user.oidProvider,
                        identifier: user.identifier,
                        addressSeed: user.addressSeed,
                        iss: user.iss,
                        aud: user.id.aud,
                        keyClaimName: user.id.keyClaimName,
                        keyClaimValue: user.id.keyClaimValue,
                        address: user.wallet,
                        email: user.email,
                        picture: user.picture,
                        name: user.name,
                        key: `${user.wallet}:${MAIN_SUFFIX}`,
                    };
                    // await createRecoveryKV({current_address: user.wallet, recovery: newrecord})
                    let createResult = await fetchPost(RECOVERY_MAIN_CREATE_KV_API_ROUTE, {current_address: user.wallet, newrecord: newrecord})
                    //console.log('createResult', createResult)
                    window.sessionStorage.setItem(MAIN_SUFFIX, JSON.stringify(newrecord))
                    //router.replace(redirectURL, undefined, { shallow: true })
                }
                const retrieveResult = window.sessionStorage.getItem(MAIN_SUFFIX)
                //console.log('get main', retrieveResult)
                if (retrieveResult) {
                    let main = JSON.parse(retrieveResult)
                    setMain(main)
                }
                router.replace(redirectURL, undefined, { shallow: true })
            }

        }
        changeMain()
    }, [mainChange, user.wallet])


    useEffect(() => {
        const addEmail1 = async () => {
            if (user.wallet) {
                let redirectURL = ''
                if (redirect && redirect.length > 0 && redirect !== asPath) {
                redirectURL = window.location.origin + `${RECOVERY_CREATE_ROUTE}/${user.wallet}?redirectTo=${redirect}`
                } else {
                    redirectURL = window.location.origin + `${RECOVERY_CREATE_ROUTE}/${user.wallet}`
                }
                //console.log('email1new', email1new)
                //console.log('existingEmail1', existingEmail1)
                if (email1new && existingEmail1.length === 0) {
                    if (addressMultisigExists) {
                        setUsed(addressMultisigExists);
                        // remove URL newIdentifier param
                        //console.log('multisigCheck', JSON.stringify(existingMultisig))
                        router.replace(redirectURL, undefined, { shallow: true })
                        return
                    }
                    //console.log('addressMainExists', addressMainExists)
                    //console.log('addressEmail2Exists', addressEmail2Exists)
                    if (addressMainExists || addressEmail2Exists) {
                        setDuplicate(true);
                        //console.log('mainCheck', mainCheck)
                        router.replace(redirectURL, undefined, { shallow: true })
                        return
                    }
                    const newrecord = {
                        provider: user.oidProvider,
                        identifier: user.identifier,
                        addressSeed: user.addressSeed,
                        iss: user.iss,
                        aud: user.id.aud,
                        keyClaimName: user.id.keyClaimName,
                        keyClaimValue: user.id.keyClaimValue,
                        address: user.wallet,
                        email: user.email,
                        avatar: user.picture,
                        name: user.name,
                        key: `${user.wallet}:${EMAIL1_SUFFIX}`,
                    };
                    let createResult = await fetchPost(RECOVERY_EMAIL1_CREATE_KV_API_ROUTE, {current_address: user.wallet, newrecord: newrecord})
                    // console.log('createResult', createResult)
                    window.sessionStorage.setItem(EMAIL1_SUFFIX, JSON.stringify(newrecord))
                    //router.push(redirectURL, undefined, { shallow: true })
                }
                    const retrieveResult = window.sessionStorage.getItem(EMAIL1_SUFFIX)
                //console.log('retrieveResult', retrieveResult)
                    if (retrieveResult) {
                    let email1 = JSON.parse(retrieveResult)
                    setEmail1(email1)
                    }
                    router.replace(redirectURL, undefined, { shallow: true })
            }
        }
        addEmail1()
    }, [email1new, user.wallet])

    useEffect(() => {
        const addEmail2 = async () => {
            if (user.wallet) {
                let redirectURL = ''
                if (redirect && redirect.length > 0 && redirect !== asPath) {
                    redirectURL = window.location.origin + `${RECOVERY_CREATE_ROUTE}/${user.wallet}?redirectTo=${redirect}`
                } else {
                    redirectURL = window.location.origin + `${RECOVERY_CREATE_ROUTE}/${user.wallet}`
                }
                //console.log('email2new', email2new)
                //console.log('existingEmail2', existingEmail2)
                if (email2new && existingEmail2.length === 0) {
                    if (addressMultisigExists) {
                        setUsed(addressMultisigExists);
                        // remove URL newIdentifier param
                        //console.log('multisigCheck', JSON.stringify(existingMultisig))
                        router.push(redirectURL, undefined, { shallow: true })
                        return
                    }
                    if (addressEmail1Exists || addressMainExists) {
                        setDuplicate(true);
                        //console.log('email1Check', email1Check)
                        router.push(redirectURL, undefined, { shallow: true })
                        return
                    }
                    const newrecord = {
                        provider: user.oidProvider,
                        identifier: user.identifier,
                        addressSeed: user.addressSeed,
                        iss: user.iss,
                        aud: user.id.aud,
                        keyClaimName: user.id.keyClaimName,
                        keyClaimValue: user.id.keyClaimValue,
                        address: user.wallet,
                        email: user.email,
                        avatar: user.picture,
                        name: user.name,
                        key: `${user.wallet}:${EMAIL2_SUFFIX}`,
                    };
                    await fetchPost(RECOVERY_EMAIL2_CREATE_KV_API_ROUTE, {current_address: user.wallet, newrecord: newrecord})
                    window.sessionStorage.setItem(EMAIL2_SUFFIX, JSON.stringify(newrecord))
                    //router.push(redirectURL, undefined, { shallow: true })
                }
                const retrieveResult = window.sessionStorage.getItem(EMAIL2_SUFFIX)
                //console.log('retrieveResult', retrieveResult)
                if (retrieveResult) {
                    let email2 = JSON.parse(retrieveResult)
                    setEmail2(email2)
                }
                router.replace(redirectURL, undefined, { shallow: true })
            }
        }
        addEmail2()
    }, [email2new, user.wallet])

    const toMultisigAddress = async () => {
        setIsCreating(true)
        if (!main) {
            setMainError('Main not added')
            return
        }
        if (!email1) {
            setEmail1Error('Email 1 not added')
            return
        }   
        if (!email2) {
            setEmail2Error('Email 2 not added')
            return
        }
        const mainSession = window.sessionStorage.getItem(MAIN_SUFFIX)
        let mainrecord = null
        if (mainSession) {
            mainrecord = JSON.parse(mainSession)
        }
        const email1Session = window.sessionStorage.getItem(EMAIL1_SUFFIX)
        let email1record = null
        if (email1Session) {
            email1record = JSON.parse(email1Session)
        }
        const email2Session = window.sessionStorage.getItem(EMAIL2_SUFFIX)
        let email2record = null
        if (email2Session) {
            email2record = JSON.parse(email2Session)
        }
        if (mainrecord && email1record && email2record) {
            let pkMain = toZkLoginPublicIdentifier(
                BigInt(mainrecord.addressSeed),
                mainrecord.iss,
            )
            let pkEmail1 = toZkLoginPublicIdentifier(
                BigInt(email1record.addressSeed),
                email1record.iss,
            )
            let pkEmail2 = toZkLoginPublicIdentifier(
                BigInt(email2record.addressSeed),
                email2record.iss,
            )
            const multiSigPublicKey = MultiSigPublicKey.fromPublicKeys({
                threshold: 1,
                publicKeys: [
                    { publicKey: pkMain, weight: 1 },
                    { publicKey: pkEmail1, weight: 1 },
                    { publicKey: pkEmail2, weight: 1 },
                ],
            });
            const msAddress = multiSigPublicKey.toSuiAddress();
            setMsAddress(msAddress)
            console.log('sui multisig address', msAddress);
            const msAddressRawBase64 = btoa(String.fromCharCode.apply(null, Array.from(multiSigPublicKey.toRawBytes())));
            let multisigResult = await createMultisig(msAddress, msAddressRawBase64)
            //console.log('multisigResult', JSON.stringify(multisigResult))
            let recoveryMain = {
                provider: mainrecord.provider,           
                identifier: mainrecord.identifier,            
                iss: mainrecord.iss,                  
                aud: mainrecord.aud,                 
                key_claim_name: mainrecord.keyClaimName,       
                key_claim_value: mainrecord.keyClaimValue,       
                wallet: mainrecord.address,             
                multisig_address: msAddress,     
                multisig_address_raw: msAddressRawBase64,                                          
                email: mainrecord.email,                 
                avatar: mainrecord.avatar,                
                name: mainrecord.name 
            }
            let mainResult = await fetchPost(RECOVERY_MAIN_MUTATE_API_ROUTE, recoveryMain)
           // console.log('mainResult', JSON.stringify(mainResult))
            let recoveryEmail1 = {
                provider: email1record.provider,           
                identifier: email1record.identifier,            
                iss: email1record.iss,                  
                aud: email1record.aud,                 
                key_claim_name: email1record.keyClaimName,       
                key_claim_value: email1record.keyClaimValue, 
                wallet: email1record.address,             
                multisig_address: msAddress,     
                multisig_address_raw: msAddressRawBase64,                                          
                email: email1record.email,                 
                avatar: email1record.avatar,                
                name: email1record.name      
            }
            let email1Result = await fetchPost(RECOVERY_EMAIL1_MUTATE_API_ROUTE, recoveryEmail1)
            //console.log('email1Result', JSON.stringify(email1Result))
            let recoveryEmail2 = {
                provider: email2record.provider,           
                identifier: email2record.identifier,            
                iss: email2record.iss,                  
                aud: email2record.aud,                 
                key_claim_name: email2record.keyClaimName,       
                key_claim_value: email2record.keyClaimValue,  
                wallet: email2record.address,             
                multisig_address: msAddress,     
                multisig_address_raw: msAddressRawBase64,                                          
                email: email2record.email,                 
                avatar: email2record.avatar,                
                name: email2record.name      
            }
            let email2Result = await fetchPost(RECOVERY_EMAIL2_MUTATE_API_ROUTE, recoveryEmail2)
            //console.log('email2Result', JSON.stringify(email2Result))
            let addresses: string[] = []
            addresses.push(mainrecord.address)
            addresses.push(email1record.address)
            addresses.push(email2record.address)
           let multisigKVResult = await createMultisigKV(addresses, msAddress)
           //console.log('multisigKVResult', JSON.stringify(multisigKVResult))
           const removedmain = await fetchPost(RECOVERY_MAIN_REMOVE_KV_API_ROUTE, {})
           const removedemail1 = await fetchPost(RECOVERY_EMAIL1_REMOVE_KV_API_ROUTE, {})
           const removedemail2 = await fetchPost(RECOVERY_EMAIL2_REMOVE_KV_API_ROUTE, {})
           await fetchPost(RECOVERY_PRE_PROFILE_CREATE_KV_API_ROUTE, {current_address: msAddress, newrecord: mainrecord})
            // console.log('removedmain', JSON.stringify(removedmain))
            // console.log('removedemail1', JSON.stringify(removedemail1))
            // console.log('removedemail2', JSON.stringify(removedemail2))
           sessionStorage.removeItem(MAIN_SUFFIX)
           sessionStorage.removeItem(EMAIL1_SUFFIX)
           sessionStorage.removeItem(EMAIL2_SUFFIX)
           setMain(null)
           setEmail1(null)
           setEmail2(null)
        }
        window.location.replace(`${PASSKEY_CREATE_ROUTE}?${NEW_PASSKEY_IDENTIFIER}=true`)
    }

    const createMultisig = async (msAddress: string, msAddressRawBase64: string) => {
        try {
            const response = await fetch(`${MULTISIG_MUTATE_API_ROUTE}`, {
                method: 'POST',
                headers: {
                'Content-Type': 'application/json',
                },
                body: JSON.stringify({identifiers: identifiers, msAddress: msAddress, msAddressRaw: msAddressRawBase64})
            });

            // if (!response.ok) {
            //     throw new Error('Failed to create recovery');
  //          }
            const result = await response.json();
            console.log('result', JSON.stringify(result))
            return result
        } catch (error) {
            console.error('Error creating recovery:', error);
        }
    }

    const createMultisigKV = async (addresses: string[], msAddress: string) => {
        try {

            const responsekv = await fetch(`${MULTISIG_CREATE_KV_ROUTE}`, {
                method: 'POST',
                headers: {
                'Content-Type': 'application/json',
                },
                body: JSON.stringify({addresses: addresses, msAddress: msAddress})
            });

            if (!responsekv.ok) {
                throw new Error('Failed to create recovery');
            }

            const resultkv = await responsekv.json();
            console.log('resultkv', JSON.stringify(resultkv))
        } catch (error) {
        console.error('Error creating recovery:', error);
        }
    }

    // const handleDeleteEmail1 = async () => {
    //     const storedEmail1: any = window.sessionStorage.getItem('email1');
    //     if (storedEmail1) {
    //         window.sessionStorage.removeItem('email1');
    //         let result = await fetchPost(RECOVERY_EMAIL1_REMOVE_KV_API_ROUTE, {})
    //         console.log('result', JSON.stringify(result))
    //         setEmail1(null)
    //     }
    //     setEmail1Delete(false)
    // }

    const handleDeleteEmail2 = async () => {
        const storedEmail2: any = window.sessionStorage.getItem('email2');
        if (storedEmail2) {
            window.sessionStorage.removeItem('email2');
            let result = await fetchPost(RECOVERY_EMAIL2_REMOVE_KV_API_ROUTE, {})
            console.log('result', JSON.stringify(result))
            setEmail2(null)
        }
        setEmail2Delete(false)
    }

    const handleMainChange = () => {
        if (redirect && redirect.length > 0 && redirect !== asPath) {
            router.push('/authzk/login?redirectTo=' + redirect + '&mainChange=true')
        } else {
            router.push('/authzk/login?mainChange=true')
        }
    }

    const handleAddEmail1 = () => {
        if (redirect && redirect.length > 0 && redirect !== asPath) {
            router.push('/authzk/login?redirectTo=' + redirect + '&newEmail1=true')
        } else {
            router.push('/authzk/login?newEmail1=true')
        }
    }

    const handleAddEmail2 = () => {
        if (redirect && redirect.length > 0 && redirect !== asPath) {
            router.push('/authzk/login?redirectTo=' + redirect + '&newEmail2=true')
        } else {
            router.push('/authzk/login?newEmail2=true')
        }
    }

    if (isLoading) return <Loading text="Loading zkLogin session..." />;

    return (
    <div className="w-screen h-screen bg-gradient-to-b bg-yellow flex flex-col items-center justify-center px-10 pt-6">
        <div className="w-full h-auto bg-white rounded-xl">
            <div className="flex flex-col items-center justify-center">
                <div className="w-20 h-20 rounded-full bg-gray-200 mt-4">
                    {main ? <img src={main.picture}  className="rounded-full"/> 
                    : 
                    <img src='https://abs.twimg.com/sticky/default_profile_images/default_profile.png'  className="rounded-full"/>}
                </div>
                <div className="text-center text-violet-950 text-xl font-bold font-default mt-2">
                    {main && main.name}
                </div>
                <div className="text-center text-violet-950 text-xs font-normal font-default my-2">
                    {main && main.email}
                </div>
            </div>
            <div className="flex justify-center">
                <button onClick={handleMainChange} className="text-center text-violet-950 text-xs font-normal font-default">Change</button>
            </div>
            <div className="w-full px-5 mt-4">
                <Separator.Root decorative className="h-px bg-yellow border-1" /> 
            </div>
            <div className="w-full">
                <div className="text-center text-violet-950 text-3xl font-bold font-default mt-4">Welcome</div>
                <div className="text-center text-violet-950 text-base font-normal font-default mt-2">We’re thrilled to have you join us!</div>
                <div className="text-center text-violet-950 text-xs font-normal font-default mt-2 px-2">Let’s set up your multi-signature wallet. The next step is to add two recovery emails for enhanced security. These emails will act as a safeguard, ensuring you can recover access to your wallet if needed.</div>
            </div>
            <div className="w-full px-5 flex flex-col gap-y-4 mt-4">
                {email1 ? 
                <>
                    <div className="flex justify-between items-center w-full">
                        <div onClick={() => setEmail1Delete(true)} className="flex justify-between items-center w-full">
                            <div className="text-violet-950 text-base font-normal font-default">{email1.email}</div>
                            <div className="w-9 h-9 bg-sky rounded-full flex items-center justify-center">
                                <MinusCircleIcon className="w-6 h-6 text-white"/>
                            </div> 
                        </div>
                    </div>
                    <DeleteEmail1Drawer email1DeleteOpen={email1Delete} 
                    onEmail1DeleteOpenChange={setEmail1Delete} onEmail1Change={setEmail1}/>
                    {/* <Drawer.Root dismissible={false} open={email1Delete}>
                        <Drawer.Trigger className="w-full">
                        <div className="flex justify-between items-center w-full">
                            <div onClick={() => setEmail1Delete(true)} className="flex justify-between items-center w-full">
                                <div className="text-violet-950 text-base font-normal font-default">{email1.email}</div>
                                <div className="w-9 h-9 bg-sky rounded-full flex items-center justify-center">
                                    <MinusCircleIcon className="w-6 h-6 text-white"/>
                                </div> 
                            </div>
                        </div>
                        </Drawer.Trigger>
                        <Drawer.Portal>
                            <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
                            <Drawer.Title className="text-white">Payment</Drawer.Title>
                            <Drawer.Content className="bg-purpple rounded-t-[10px] h-[60%] fixed bottom-0 left-0 right-0">
                                <div className="text-white text-xl font-bold font-default p-5">Delete Recovery Email</div>
                                <div className="text-white text-base font-semibold font-default px-5 mt-2">Are you sure you want to delete this recovery email?</div>
                                <div className="text-white text-sm font-normal font-default px-5 mt-2">Deleting this email will remove it from your security setup. To keep your multi-signature protection active, you’ll need to add a new recovery email after the deletion.</div>
                                <div className="flex justify-around mt-20">
                                    <button onClick={handleDeleteEmail1} className="bg-sky py-3 rounded-xl">
                                        <span className="font-bold text-white px-10">Confirm</span>
                                    </button>
                                    <button onClick={() => setEmail1Delete(false)} className="bg-white py-3 rounded-xl">
                                        <span className="font-bold text-purpple px-10">Cancel</span>
                                    </button>
                                </div>
                            </Drawer.Content>
                        </Drawer.Portal>
                    </Drawer.Root> */}
                </>
                    : 
                    <div className="flex justify-between items-center w-full">
                        <div className="text-violet-950 text-base font-normal font-default">Recovery Email <span className="text-red-500">*</span></div>
                        <div onClick={handleAddEmail1} className="w-9 h-9 bg-sky rounded-full flex items-center justify-center">
                            <PlusCircleIcon className="w-6 h-6 text-white"/>
                        </div>
                    </div>
                }
                {email2 ? 
                    <Drawer.Root dismissible={false} open={email2Delete}>
                        <Drawer.Trigger className="w-full">
                            <div className="flex justify-between items-center w-full">
                                <div onClick={() => setEmail2Delete(true)} className="flex justify-between items-center w-full">
                                    <div className="text-violet-950 text-base font-normal font-default">{email2.email}</div>
                                    <div className="w-9 h-9 bg-sky rounded-full flex items-center justify-center">
                                        <MinusCircleIcon className="w-6 h-6 text-white"/>
                                    </div> 
                                </div>
                            </div>
                        </Drawer.Trigger>
                        <Drawer.Portal>
                            <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
                            <Drawer.Title className="text-white">Payment</Drawer.Title>
                            <Drawer.Content className="bg-purpple rounded-t-[10px] h-[60%] fixed bottom-0 left-0 right-0">
                                <div className="text-white text-xl font-bold font-default p-5">Delete Recovery Email</div>
                                <div className="text-white text-base font-semibold font-default px-5 mt-2">Are you sure you want to delete this recovery email?</div>
                                <div className="text-white text-sm font-normal font-default px-5 mt-2">Deleting this email will remove it from your security setup. To keep your multi-signature protection active, you’ll need to add a new recovery email after the deletion.</div>
                                <div className="flex justify-around mt-20">
                                    <button onClick={handleDeleteEmail2} className="bg-sky py-3 rounded-xl">
                                        <span className="font-bold text-white px-10">Confirm</span>
                                    </button>
                                    <button onClick={() => setEmail2Delete(false)} className="bg-white py-3 rounded-xl">
                                        <span className="font-bold text-purpple px-10">Cancel</span>
                                    </button>
                                </div>
                            </Drawer.Content>
                        </Drawer.Portal>
                    </Drawer.Root> 
                    : 
                    <div className="flex justify-between items-center w-full">
                        <div className="text-violet-950 text-base font-normal font-default">Recovery Email <span className="text-red-500">*</span></div>
                        <div onClick={handleAddEmail2} className="w-9 h-9 bg-sky rounded-full flex items-center justify-center">
                            <PlusCircleIcon className="w-6 h-6 text-white"/>
                        </div>
                    </div>
                }
            </div>
            <div className="mt-4">
                <div className="text-center text-violet-950 text-lg font-bold font-default">Setup Progress</div>
                <div className="flex justify-between mt-2 px-2">
                    <div className="text-center text-violet-950 text-lg font-bold font-default flex justify-between items-center">
                        <div>Step 1</div>
                        {main && email1 && email2 ? 
                            <div>
                                <CheckCircleIcon className="w-10 h-10 text-violet-950"/>
                            </div>
                        : 
                            <div>
                                <EllipsisHorizontalCircleIcon className="w-10 h-10 text-violet-950"/>
                            </div>
                        }

                    </div>
                    <div className="text-center text-violet-950 text-lg font-bold font-default flex justify-between items-center">
                        <div>Step 2</div>
                        <div>
                            <XCircleIcon className="w-10 h-10 text-violet-950"/>
                        </div>
                    </div>
                    <div className="text-center text-violet-950 text-lg font-bold font-default flex justify-betwee items-center">
                        <div>Step 3</div>
                        <div>
                            <XCircleIcon className="w-10 h-10 text-violet-950"/>
                        </div>
                    </div>
                </div>
            </div>
            {duplicate && <h3 className="mt-5 text-red-500">{user.oidProvider} {user.email} already added</h3>}
            {used && (
                <p className="mt-5 text-red-500">Account {user.oidProvider} {user.email} Used By Address: {used}</p>
            )}
            {mainError && (
                <p className="mt-5 text-red-500">{mainError}</p>
            )}
            {email1Error && (
                <p className="mt-5 text-red-500">{email1Error}</p>
            )}
            {email2Error && (
                <p className="mt-5 text-red-500">{email2Error}</p>
            )}
            { email1 && email2 && main ? (<div className="w-full px-5 my-4">
                {/* <button onClick={toMultisigAddress} className="bg-sky py-2.5 rounded-lg flex justify-center hover:bg-sky/80 w-full">
                    {isCreating ? (<span className="text-white text-base text-center font-bold font-default"> <LoadingDots /></span>) 
                    : (<span className="text-white text-base text-center font-bold font-default">Proceed</span>)}
                    
                </button> */}
                {isCreating ? (
                    <button className="bg-sky py-2.5 rounded-lg flex justify-center hover:bg-sky/80 w-full">
                        <span className="text-white text-base text-center font-bold font-default"> <LoadingDots /> </span>
                    </button>) : (
                        <button onClick={toMultisigAddress} className="bg-sky py-2.5 rounded-lg flex justify-center hover:bg-sky/80 w-full">
                        <span className="text-white text-base text-center font-bold font-default">Proceed</span>
                    </button>
                    )}
            </div>) : (
                <div className="w-full px-5 my-4">
                    <button className="bg-sky/50 py-2.5 rounded-lg flex justify-center w-full">
                        <span className="text-white text-base text-center font-bold font-default">Proceed</span>
                    </button>
                </div>

            )}

        </div>
    </div>
    )
})