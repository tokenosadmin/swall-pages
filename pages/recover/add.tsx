import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { MultiSigPublicKey } from '@mysten/sui/multisig';
import {PublicKey } from '@mysten/sui/cryptography';
import { toZkLoginPublicIdentifier } from '@mysten/sui/zklogin';
import { MULTISIG_CREATE_KV_ROUTE, MULTISIG_MUTATE_API_ROUTE, MULTISIG_RETRIEVE_KV_ROUTE, 
    RECOVERY_CREATE_KV_ROUTE, RECOVERY_REMOVE_KV_ROUTE, RECOVERY_RETRIEVE_KV_ROUTE } from "const";
import { API_HOST } from "lib/api/move";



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

    // useEffect(() => {
    //     const addRecovery = async () => {
    //         const storedIdentifiers = sessionStorage.getItem('identifiers');
    //         if (storedIdentifiers) { 
    //           const parsedIdentifiers = JSON.parse(storedIdentifiers);
    //           if (parsedIdentifiers.length > 0) {
    //             setIdentifiers(parsedIdentifiers)
    //           }
    //         }
    //         //console.log('user ', JSON.stringify(user))
    //         if (user) {
    //           // Check if this is the first time loading the page
    //             const isFirstLoad = sessionStorage.getItem('isFirstLoad') === null;
    //               //console.log('isFirstLoad', isFirstLoad)
    //             if (isFirstLoad) {
    //                 const newIdentifier = {
    //                     provider: user.oidProvider,
    //                     identifier: user.identifier,
    //                     addressSeed: user.addressSeed,
    //                     iss: user.iss,
    //                     aud: user.id.aud,
    //                     keyClaimName: user.id.keyClaimName,
    //                     keyClaimValue: user.id.keyClaimValue,
    //                     address: user.wallet,
    //                     email: user.email,
    //                     picture: user.picture,
    //                     name: user.name,
    //                     index: identifiers?.length || 0,
    //                 };
    //                   // Set the flag in sessionStorage
    //                 sessionStorage.setItem('isFirstLoad', 'false');
    //                 // Push new identifier into session storage identifier array
    //                 const storedIdentifiers = sessionStorage.getItem('identifiers');
    //                 let updatedIdentifiers = [];
    
    //                 if (storedIdentifiers) {
    //                     updatedIdentifiers = JSON.parse(storedIdentifiers);
    //                 }
    
    //                 // check if the identifier already exists in the session storage
    //                 const identifierExists = updatedIdentifiers.some(
    //                     (item: any) => item.identifier === newIdentifier.identifier
    //                 );
    //                 // TODO check if the identifier already exists in the database
    //                 if (identifierExists) {
    //                     setDuplicate(true);
    //                     return
    //                 } 
    //                 // const multisigAddress = await kv.get(`${user.wallet}_multisig`);
    //                 // console.log('multisigAddress', multisigAddress)
    //                 // Call recover getmultisig API
    //                 let multisigAddress = null;
    //                 try {
    //                     const response = await fetch(`${MULTISIG_RETRIEVE_KV_ROUTE}`, {
    //                         method: 'POST',
    //                         headers: {
    //                             'Content-Type': 'application/json',
    //                         },
    //                         body: JSON.stringify({ wallet: user.wallet }),
    //                     });
                        
    //                     if (!response.ok) {
    //                         throw new Error('Failed to fetch multisig data');
    //                     }
                        
    //                     const data = await response.json();
    //                     console.log('multisigAddress', JSON.stringify(data.multisig))
    //                     if (data.multisig) {
    //                         multisigAddress = data.multisig;
    //                         setUsed(multisigAddress);
    //                         return;
    //                     }
    //                 } catch (error) {
    //                     console.error('Error fetching multisig data:', error);
    //                 }
                    
    //                 // if(multisigAddress) {
    //                 //     setUsed(multisigAddress)
    //                 //     return
    //                 // } 
    //                 if(!identifierExists && !multisigAddress) {
    //                     updatedIdentifiers.push(newIdentifier);
    //                     sessionStorage.setItem('identifiers', JSON.stringify(updatedIdentifiers));
    //                     setIdentifiers(updatedIdentifiers);
    //                 }    
    //             }
    //         };
    //     }
    //     addRecovery()
    // }, [user])
    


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
        <div>
            {duplicate ? <h3 className="mt-5 text-red-500">{user.oidProvider} {user.email} already added</h3> : null}
            {used && (
                <p className="mt-5 text-red-500">Account {user.oidProvider} {user.email} Used By Address: {used}</p>
            )}
            {identifiers.length > 0 ? (
            <ul>
                {identifiers.map((identifier: any, index: any) => (
                    <div>
                        <li key={index}>
                            <p>Provider: {identifier.provider}</p>
                            <p>Email: {identifier.email}</p>
                            {/* {identifier.picture && <img src={identifier.picture} width={100} height={100} className="rounded-full"/>} */}
                            <p>Picture: {identifier.picture}</p>
                            {/* <img src="https://lh3.googleusercontent.com/a/ACg8ocIv5Hkus7DuuncBhNULGJcbLuKGP82RYyH4FrHyjqq0NO6TmXs_=s96-c" width={100} height={100}/> */}
                            <p>Full Name: {identifier.name}</p>
                            {/* <p>Given Name: {identifier.given_name}</p>
                            <p>Family Name: {identifier.family_name}</p> */}
                            <p>Identifier: {identifier.identifier}</p>
                            <p>Address: {identifier.address}</p>
                        </li>
                        <button onClick={() => handleDelete(identifier)}>Delete</button>
                    </div>
                ))}
            </ul>
            ) : (<div></div>)}
                      <div>
              <button onClick={handleAdd}>Add recovery</button>
          </div>
          { identifiers.length < 3 ? 
            (<div>
              <button disabled>Confirm disabled</button>
            </div>): (<div>
              <button onClick={toMultisigAddress}>Confirm</button>
            </div>)
          }
    </div>
    )
})