import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { MultiSigPublicKey } from '@mysten/sui/multisig';
import {PublicKey } from '@mysten/sui/cryptography';
import { toZkLoginPublicIdentifier } from '@mysten/sui/zklogin';
import { MULTISIG_CREATE_KV_ROUTE, MULTISIG_MUTATE_API_ROUTE, MULTISIG_RETRIEVE_KV_ROUTE, 
    RECOVERY_CREATE_KV_ROUTE, RECOVERY_REMOVE_KV_ROUTE, RECOVERY_RETRIEVE_KV_ROUTE } from "const";
import { API_HOST } from "lib/api/move";
import * as Separator from "@radix-ui/react-separator";
import { CheckCircleIcon, PlusCircleIcon, XCircleIcon } from "@heroicons/react/24/outline";




export default withZkLoginSessionRequired( ({session} : {session: any}) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const [identifiers, setIdentifiers] = useState<any[]>([]);
    const [msAddress, setMsAddress] = useState<string>('');
    const [duplicate, setDuplicate] = useState<boolean>(false);
    const [used, setUsed] = useState<any>(null);
    const router = useRouter();

    const getMultisigKV = async () => {
        const response = await fetch(`${API_HOST}${MULTISIG_RETRIEVE_KV_ROUTE}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ wallet: user.wallet }),
        });
        if (!response.ok) {
            throw new Error('Failed to retrieve multisig');
        }

        const result = await response.json();
        console.log('multisig ' +  user.wallet + ' ' +  JSON.stringify(result))
        return result
    }

    const getRecoveryKV = async () => {
        const response = await fetch(`${RECOVERY_RETRIEVE_KV_ROUTE}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ wallet: user.wallet }),
        });
        const result = await response.json();
        console.log('multisig ' + user.wallet + ' ' + JSON.stringify(result))
        return result
    }

    const createRecoveryKV = async (recovery: any) => {
        const response = await fetch(`${RECOVERY_CREATE_KV_ROUTE}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ current_address: user.wallet, recovery: recovery }),
        });
        const result = await response.json();
        console.log('recovery ' + user.wallet + ' ' + JSON.stringify(result))
        return result
    }

    const removeRecoveryKV = async (addresses: string[]) => {
        const response = await fetch(`${RECOVERY_REMOVE_KV_ROUTE}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ addresses: addresses }),
        });
        const result = await response.json();
        console.log('recovery ' + user.wallet + ' ' + JSON.stringify(result))
        return result
    }

    useEffect(() => {
        const addRecovery = async () => {
            const storedRecoveries = window.sessionStorage.getItem('identifiers');
            if (storedRecoveries) { 
              const parsedRecoveries = JSON.parse(storedRecoveries);
              if (parsedRecoveries.length > 0) {
                setIdentifiers(parsedRecoveries)
              }
            }
            if (user) {
                const isFirstLoad = sessionStorage.getItem('isFirstLoad') === null;
                console.log('isFirstLoad', isFirstLoad)
                if (isFirstLoad) {
                    window.sessionStorage.setItem('isFirstLoad', 'false');
                    let multisigAddress = null;
                    let multisigData = await getMultisigKV()
                    if (multisigData.multisig) {
                        multisigAddress = multisigData.multisig;
                        setUsed(multisigAddress);
                        return;
                    }
                    let recoveryData = await getRecoveryKV()
                    if (recoveryData.recovery) {
                        console.log('recovery', JSON.stringify(recoveryData.recovery))
                        setDuplicate(true);
                        return
                    } 
                                      
                    // TODO get identifiers from session storage
                    const newIdentifier = {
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
                        key: `${user.wallet}_recovery`,
                        index: identifiers?.length || 0,
                    };
                    const storedIdentifiers = window.sessionStorage.getItem('identifiers');
                    let updatedIdentifiers = [];
    
                    if (storedIdentifiers) {
                        updatedIdentifiers = JSON.parse(storedIdentifiers);
                    }
                    if(!recoveryData.recovery && !multisigData.multisig) {
                        let newRecover = await createRecoveryKV({current_address: user.wallet, recovery: newIdentifier})
                        updatedIdentifiers.push(newIdentifier);
                        window.sessionStorage.setItem('identifiers', JSON.stringify(updatedIdentifiers));

                        setIdentifiers(updatedIdentifiers);
                    }
                }
  
            }
            // TODO set identifiers
        }
        addRecovery()
    }, [user])


    async function toMultisigAddress(): Promise<void> {
        let pks: { publicKey: PublicKey; weight: number }[] = [];
        let identifiersToSave: string[] = []
        identifiers.map(i => identifiersToSave.push(i.identifier))

        //TODO check if the multisig address already exists in KV
       // const multisigAddress = await kv.get(`${user.wallet}_multisig`);
        //console.log('multisigAddress', multisigAddress)
        // const storedIdentifiers = sessionStorage.getItem('identifiers');
        // if (storedIdentifiers) {
        //   identifiersToSave = JSON.parse(storedIdentifiers);
        //   //storedIdentifiers.map(i => identifiersToSave.push(i.identifier))
        // }
        // const data = await checkAuthRecoveryExists(identifiersToSave)
        // console.log('data', data)
        // if (multisigAddress) {
        //     setUsed(multisigAddress)
        //     return
        // }
        identifiers.forEach((item: any) => {
            let pk = toZkLoginPublicIdentifier(
                BigInt(item.addressSeed),
                item.iss,
            )
            //const pk = toPkIdentifier(item);
            pks.push({ publicKey: pk, weight: 1 });
        });

        const multiSigPublicKey = MultiSigPublicKey.fromPublicKeys({
            threshold: 1,
            publicKeys: pks
        });
        //console.log(multiSigPublicKey.toSuiAddress());
        //user?.multisigAddress = multiSigPublicKey.toSuiAddress();setMsAddress
        console.log('multiSigPublicKey raw bytes', multiSigPublicKey.toRawBytes());

        const msAddressRawBase64 = btoa(String.fromCharCode.apply(null, Array.from(multiSigPublicKey.toRawBytes())));

        setMsAddress(multiSigPublicKey.toSuiAddress());
        const msAddress = multiSigPublicKey.toSuiAddress();
        const addresses: string[] = []
        identifiers.map(i => addresses.push(i.address))
        await createMultisig(msAddress, msAddressRawBase64)
        await createMultisigKV(addresses, msAddress)
        const removed = await removeRecoveryKV(addresses)
        setIdentifiers([]);
        sessionStorage.removeItem('identifiers');
        sessionStorage.removeItem('isFirstLoad');
        console.log('keys removed', JSON.stringify(removed));
        //router.push('/passkey/create')
        
        // try {
        //     const response = await fetch('/api/recover/create', {
        //         method: 'POST',
        //         headers: {
        //         'Content-Type': 'application/json',
        //         },
        //         body: JSON.stringify({identifiers: identifiers, msAddress: multiSigPublicKey.toSuiAddress(), msAddressRaw: msAddressRawBase64})
        //     });

        //     if (!response.ok) {
        //         throw new Error('Failed to create recovery');
        //     }

        //     const result = await response.json();
        //     console.log('result', JSON.stringify(result))

        //     const responsekv = await fetch('/api/recover/createkv', {
        //         method: 'POST',
        //         headers: {
        //         'Content-Type': 'application/json',
        //         },
        //         body: JSON.stringify({current_address: user.wallet, multisig_address: multiSigPublicKey.toSuiAddress()})
        //     });

        //     if (!responsekv.ok) {
        //         throw new Error('Failed to create recovery');
        //     }

        //     const resultkv = await responsekv.json();
        //     console.log('resultkv', JSON.stringify(resultkv))

        //     //TODO save the recovery in KV
        //     //await kv.set(`${user.wallet}_multisig`, multiSigPublicKey.toSuiAddress());

        //     setIdentifiers([]);
        //     sessionStorage.removeItem('identifiers');
        //     sessionStorage.removeItem('isFirstLoad');
        //     //console.log('Recovery created:', result);
        //     router.push('/passkey/create')
        // } catch (error) {
        // console.error('Error creating recovery:', error);
        // }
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

            if (!response.ok) {
                throw new Error('Failed to create recovery');
            }

            const result = await response.json();
            console.log('result', JSON.stringify(result))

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


    const handleDelete = async (identifierToDelete: any) => {
        const storedIdentifiers = window.sessionStorage.getItem('identifiers');
        
        if (storedIdentifiers) {
            let updatedIdentifiers = JSON.parse(storedIdentifiers);
            updatedIdentifiers = updatedIdentifiers.filter((item: any) => item.identifier !== identifierToDelete.identifier);
            window.sessionStorage.setItem('identifiers', JSON.stringify(updatedIdentifiers));
            await removeRecoveryKV([identifierToDelete.key])
            setIdentifiers(updatedIdentifiers);
            setDuplicate(false)
            setUsed(null)
        }
    };


    const handleAdd = () => {
        sessionStorage.removeItem('isFirstLoad');
        router.push('/authzk/login')
    }

    if (isLoading) return <p>Loading zkLogin session...</p>;

    return (
        // <div>
        //     {duplicate ? <h3 className="mt-5 text-red-500">{user.oidProvider} {user.email} already added</h3> : null}
        //     {used && (
        //         <p className="mt-5 text-red-500">Account {user.oidProvider} {user.email} Used By Address: {used}</p>
        //     )}
        //     {identifiers.length > 0 ? (
        //     <ul>
        //         {identifiers.map((identifier: any, index: any) => (
        //             <div>
        //                 <li key={index}>
        //                     <p>Provider: {identifier.provider}</p>
        //                     <p>Email: {identifier.email}</p>
        //                     {/* {identifier.picture && <img src={identifier.picture} width={100} height={100} className="rounded-full"/>} */}
        //                     <p>Picture: {identifier.picture}</p>
        //                     {/* <img src="https://lh3.googleusercontent.com/a/ACg8ocIv5Hkus7DuuncBhNULGJcbLuKGP82RYyH4FrHyjqq0NO6TmXs_=s96-c" width={100} height={100}/> */}
        //                     <p>Full Name: {identifier.name}</p>
        //                     {/* <p>Given Name: {identifier.given_name}</p>
        //                     <p>Family Name: {identifier.family_name}</p> */}
        //                     <p>Identifier: {identifier.identifier}</p>
        //                     <p>Address: {identifier.address}</p>
        //                 </li>
        //                 <button onClick={() => handleDelete(identifier)}>Delete</button>
        //             </div>
        //         ))}
        //     </ul>
        //     ) : (<div></div>)}
        //               <div>
        //       <button onClick={handleAdd}>Add recovery</button>
        //     </div>
        //     { identifiers.length < 3 ? 
        //         (<div>
        //         <button disabled>Confirm disabled</button>
        //         </div>): (<div>
        //         <button onClick={toMultisigAddress}>Confirm</button>
        //         </div>)
        //     }
        // </div>
        <div className="w-screen h-screen bg-gradient-to-b bg-yellow flex flex-col items-center justify-center px-10 pt-6">
            <div className="w-full h-auto bg-white rounded-xl">
                <div className="flex flex-col items-center justify-center">
                    <div className="w-20 h-20 rounded-full bg-yellow mt-4">
                    </div>
                    <div className="text-center text-violet-950 text-xl font-bold font-default mt-2">
                        Roy William
                    </div>
                    <div className="text-center text-violet-950 text-xs font-normal font-default my-2">
                        roywilliam@gmail.com
                    </div>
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
                    <div className="flex justify-between items-center">
                        <div className="text-violet-950 text-base font-normal font-default">Recovery Email</div>
                        <div className="w-9 h-9 bg-sky rounded-full flex items-center justify-center">
                            <PlusCircleIcon className="w-6 h-6 text-white"/>
                        </div>
                    </div>
                    <div className="flex justify-between items-center">
                        <div className="text-violet-950 text-base font-normal font-default">Recovery Email</div>
                        <div className="w-9 h-9 bg-sky rounded-full flex items-center justify-center">
                            <PlusCircleIcon className="w-6 h-6 text-white"/>
                        </div>
                    </div>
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
                <div className="w-full px-5 my-4">
                    <div className="bg-sky py-2.5 rounded-lg flex justify-center">
                        <span className="text-white text-base text-center font-bold font-default">Proceed</span>
                    </div>
                </div>
            </div>
        </div>
    )
})