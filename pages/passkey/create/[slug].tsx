import { FormEvent, Fragment, useEffect, useState } from "react";
import { supported, create } from "@github/webauthn-json";
import { withIronSessionSsr } from "iron-session/next";
import { useRouter } from "next/router";
import { API_HOST, RPID } from "lib/api/move";
import { useZkLoginSession, withZkLoginSessionRequired } from "lib/zklogin/client";
import { GetServerSideProps } from "next";
import { MAIN_SUFFIX, MULTISIG_RETRIEVE_KV_ROUTE, NOSTR_CREATE_ROUTE, PASSKEY_CREATE_API_ROUTE, PASSKEY_CREATE_KV_API_ROUTE, PASSKEY_CREATE_ROUTE, PASSKEY_RETRIEVE_BY_ADDRESS_API_ROUTE, PASSKEY_RETRIEVE_KV_API_ROUTE, RECOVERY_MAIN_CREATE_KV_API_ROUTE, RECOVERY_MAIN_RETRIEVE_KV_API_ROUTE, RECOVERY_PRE_PROFILE_RETRIEVE_KV_API_ROUTE } from "const";
import { generateChallenge } from "lib/passkey";
import { customAlphabet } from 'nanoid'
import * as Separator from "@radix-ui/react-separator";
import { CheckCircleIcon, EllipsisHorizontalCircleIcon,  XCircleIcon} from "@heroicons/react/24/outline";
import { fetchPost, getPreProfileKV } from "client";
import moment from "moment";
import { getNostrKV } from "client/nostr";
import { createPasskeyKV, createPasskeyRecord, getPasskeyKV } from "client/passkey";
import { LoadingDots } from "components/icons";

export const getServerSideProps: GetServerSideProps = async (context: any) => {
    const { slug } = context.params as { slug: string };
    let newPasskey = ''
    if ( context.query.newPasskey ) {
        newPasskey = context.query.newPasskey as string
        //console.log('in newPasskey ' + newPasskey)
    }
    let multisigAddress = slug
    let existingPasskey = await getPasskeyKV(multisigAddress)
    let mainRes = await getPreProfileKV(multisigAddress)
    //console.log('in getServerSideProps mainRes ' + JSON.stringify(mainRes))
    let existingMain = null
    if (mainRes) {
        existingMain = mainRes
    }
    return { props: { multisigAddress, newPasskey, existingPasskey, existingMain } };
}


export default withZkLoginSessionRequired( ({session, multisigAddress, newPasskey, existingPasskey, existingMain} : 
  {session: any, multisigAddress: string, redirectTo: string, newPasskey: string, existingPasskey: any, existingMain: any}) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const router = useRouter();
    const [passkeys, setPasskeys] = useState<any[]>([]);
    const [error, setError] = useState("");
    const [finished, setFinished] = useState(false);
    const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
    const [challenge, setChallenge] = useState<string | null>(null);
    const [main, setMain] = useState<any>(null);
    const [username, setUsername] = useState<any>(null);
    const redirect = router.query.redirectTo
    const asPath = router.asPath
    const [isCreating, setIsCreating] = useState<boolean>(false);

    //let username: any = null

    const passkeyNew: boolean = newPasskey ? true : false

    useEffect(() => {
        const addPasskey = async () => {
            let redirectURL = ''
            if (redirect && redirect.length > 0 && redirect !== asPath) {
                redirectURL = window.location.origin + `${PASSKEY_CREATE_ROUTE}/${multisigAddress}?redirectTo=${redirect}`
            } else {
                redirectURL = window.location.origin + `${PASSKEY_CREATE_ROUTE}/${multisigAddress}`
            }
                //let getPasskey = await fetchPost(PASSKEY_RETRIEVE_KV_API_ROUTE, {multisigAddress: multisigAddress})
            console.log('passkeyNew', !existingPasskey, passkeyNew)
            if (existingPasskey) {
                setUsername(existingPasskey.username)
            }
            if (passkeyNew && !existingPasskey) {
                // await createRecoveryKV({current_address: user.wallet, recovery: newrecord})
                const today = moment().format('YYYYMMDD')
                const nanoid = customAlphabet(
                    '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
                    10
                )
                let username = 'Swall-' + today + nanoid()
                
                window.sessionStorage.setItem('passkey', username)
                router.replace(redirectURL, undefined, { shallow: true })
            }
            if (existingMain) {
                setMain(existingMain)
            }
            // let getMain = await fetchPost(RECOVERY_PRE_PROFILE_RETRIEVE_KV_API_ROUTE, {current_address: multisigAddress})
            // console.log('getResult', getMain)
            // if (getMain) {
            //     //let mainJSON = JSON.parse(getMain)
            //     setMain(getMain)
            // }
            let username = window.sessionStorage.getItem('passkey')
            setUsername(username)
            console.log('username', username)
            router.replace(redirectURL, undefined, { shallow: true })
            //window.location.replace(redirectURL)
        }
        addPasskey()
    }, [user, passkeyNew])

    useEffect(() => {
        const checkAvailability = async () => {
          const available =
            await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
          setIsAvailable(available && supported());
          
        };
        checkAvailability();
    }, []);

     
    useEffect(() => {
            const createChallenge = () => {
                const challenge = generateChallenge();
                sessionStorage.setItem("challenge", challenge);
                setChallenge(challenge);
            }
            createChallenge();
    }, [])

    // const fetchPasskeys = async () => {
    //     const response = await fetch(`${PASSKEY_RETRIEVE_BY_ADDRESS_API_ROUTE}`, {
    //       method: 'POST',
    //       body: JSON.stringify({ multisigAddress }),
    //       headers: {
    //         'Content-Type': 'application/json',
    //       },
    //     });
    //     const data = await response.json();
    //     console.log('passkeys', data);
    //     setPasskeys(data);
    // };

    // useEffect(() => {
    //     const fetchPasskeys = async () => {
    //       const response = await fetch(`${PASSKEY_RETRIEVE_BY_ADDRESS_API_ROUTE}`, {
    //         method: 'POST',
    //         body: JSON.stringify({ multisigAddress }),
    //         headers: {
    //           'Content-Type': 'application/json',
    //         },
    //       });
    //       const data = await response.json();
    //       console.log('passkeys', data);
    //       setPasskeys(data);
    //     };
    //     fetchPasskeys();
    //   }, [passkey]);

    // const createPasskeyRecord = async ( displayname: string, username: string, credential: any, 
    //     challenge: string, multisigAddress: string ) => {
    //     const result = await fetch(`${PASSKEY_CREATE_API_ROUTE}`, {
    //         method: "POST",
    //         body: JSON.stringify({ displayname, username, credential, challenge, multisigAddress, current_address: user.wallet }),
    //         headers: {
    //           "Content-Type": "application/json",
    //         },
    //       });
    //       //console.log('result', result);
    //       const data = await result.json();
    //       console.log('passkey record', data);
    //       return data
    // }

    // const createPasskeyKV = async ( passkey: any, multisigAddress: string ) => {
    //     const result = await fetch(`${PASSKEY_CREATE_KV_API_ROUTE}`, {
    //         method: "POST",
    //         body: JSON.stringify({ passkey, multisigAddress }),
    //         headers: {
    //           "Content-Type": "application/json",
    //         },
    //       });
    //       const data = await result.json();
    //       console.log('passkey kv', data);
    // }


    const createPasskey = async () => {
        setIsCreating(true)
        const displayname = username
        const credential = await create({
            publicKey: {
                challenge: challenge as string,
                rp: {
                    name: "next-webauthn",
                    id: RPID
                },
                user: { 
                    id: window.crypto.randomUUID(),
                    name: username,
                    displayName: displayname,
                },
                pubKeyCredParams: [{ alg: -7, type: "public-key" }],
                timeout: 60000,
                attestation: "direct",
                authenticatorSelection: {
                    residentKey: "required",
                    userVerification: "required",
                },
            },
        });
        let result = await createPasskeyRecord(displayname, username, credential, challenge as string, multisigAddress, user.wallet);
       // console.log('passkey', JSON.stringify(result));
        let passkey = {
            id: result?.userId,
            username: username,
        }
        await createPasskeyKV(passkey, multisigAddress);
        window.sessionStorage.removeItem('passkey')
        window.location.replace(`${NOSTR_CREATE_ROUTE}`)

    }

    // if(loading) {
    //     return <div>Creating Passkey...</div>
    // }

    return (
    <div className="w-screen h-screen bg-gradient-to-b bg-yellow flex flex-col items-center justify-center px-10 pt-6">
        <div className="w-full h-auto bg-white rounded-xl">
            <div className="flex flex-col items-center justify-center">
                {/* {JSON.stringify(existingMain)} */}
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
            <div className="w-full px-5 mt-4">
                <Separator.Root decorative className="h-px bg-yellow border-1" /> 
            </div>
            <div className="w-full">
                <div className="text-center text-violet-950 text-3xl font-bold font-default mt-4">Welcome</div>
                <div className="text-center text-violet-950 text-base font-normal font-default mt-2">Secure your transactions!</div>
                <div className="text-center text-violet-950 text-xs font-normal font-default mt-2 px-2">
                To ensure the security of your transactions, please create your Swall Passkey. This unique passkey will act as your personal authorization tool, allowing only you to sign off on transactions securely.
                </div>
            </div>
            <div className="w-full px-5 mt-4">
                <div className=" text-violet-950 text-base font-bold font-default mt-2">Passkey Name</div>
                <div className=" text-violet-950 text-base font-normal font-default mt-2">{username}</div>
            </div>
            <div className="mt-4">
                <div className="text-center text-violet-950 text-lg font-bold font-default">Setup Progress</div>
                <div className="flex justify-between mt-2 px-2">
                    <div className="text-center text-violet-950 text-lg font-bold font-default flex justify-between items-center">
                        <div>Step 1</div>
                        <div>
                            <CheckCircleIcon className="w-10 h-10 text-violet-950"/>
                        </div>

                    </div>
                    <div className="text-center text-violet-950 text-lg font-bold font-default flex justify-between items-center">
                        <div>Step 2</div>
                        <div>
                            <EllipsisHorizontalCircleIcon className="w-10 h-10 text-violet-950"/>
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
            <div className="w-full px-5 my-4">
                {isCreating ? (
                    <button className="bg-sky py-2.5 rounded-lg flex justify-center hover:bg-sky/80 w-full">
                    <span className="text-white text-base text-center font-bold font-default"> <LoadingDots /></span>
                </button>
                ) 
                : (<button onClick={createPasskey} className="bg-sky py-2.5 rounded-lg flex justify-center hover:bg-sky/80 w-full">
                    <span className="text-white text-base text-center font-bold font-default">Proceed</span>
                </button>)}
            </div>

        </div>
    </div>
        // <div>
        //     <h1>Create Passkey</h1>
        //     <p>Multisig Address: {multisigAddress}</p>
        //     <ul>
        //     <h3>Passkeys List in DB</h3>
        //     {/* {loading ? <div>Loading...</div> : passkeys.length > 0 ? passkeys.map((passkey) => (
        //         <li key={passkey.id} className="flex flex-row">
        //         <div className="px-5">id: {passkey.id}</div>
        //         <div className="px-5">username: {passkey.username}</div>
        //         <div className="px-5">displayname: {passkey.displayname}</div>
        //         </li>
        //     )) : <p>No passkeys found</p>}
        //     </ul> */}

        //     {passkeys.length > 0 ? passkeys.map((passkey) => (
        //         <li key={passkey.id} className="flex flex-row">
        //         <div className="px-5">id: {passkey.id}</div>
        //         <div className="px-5">username: {passkey.username}</div>
        //         <div className="px-5">displayname: {passkey.displayname}</div>
        //         </li>
        //     )) : <p>No passkeys found</p>}
        //     </ul>
            
        //     {isAvailable ? (
        //         <button onClick={createPasskey} className="bg-blue-600">Create Passkey</button>
        //     ): (<div>Passkey is not available</div>)}
        //     {error != null ? <pre>{error}</pre> : null}
            
            
        // </div>
    )
})