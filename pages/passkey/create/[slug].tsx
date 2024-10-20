import { FormEvent, Fragment, useEffect, useState } from "react";
import { supported, create } from "@github/webauthn-json";
import { withIronSessionSsr } from "iron-session/next";
import { useRouter } from "next/router";
import { API_HOST, RPID } from "lib/api/move";
import { useZkLoginSession, withZkLoginSessionRequired } from "lib/zklogin/client";
import { GetServerSideProps } from "next";
import { AUTH_API_BASE } from "lib/zklogin/env";
import Link from "next/link";
import { useAtom } from "jotai";
import { multiSigAtom } from "atoms";
import { MULTISIG_RETRIEVE_KV_ROUTE, PASSKEY_CREATE_API_ROUTE, PASSKEY_CREATE_KV_API_ROUTE, PASSKEY_RETRIEVE_BY_ADDRESS_API_ROUTE } from "const";
import { generateChallenge } from "lib/passkey";
import { customAlphabet } from 'nanoid'

export const getServerSideProps: GetServerSideProps = async (context: any) => {
    //console.log('in account slug ' + JSON.stringify(context.query))
    const { slug } = context.params as { slug: string };
    // let redirectTo = ''
    // if ( context.query.redirectTo ) {
    //   redirectTo = context.query.redirectTo as string
    //   console.log('in redirect redirectTo ' + redirectTo)
    // }
    //let metadata = null
    let multisigAddress = slug
    //console.log('in passkey create slug ' + JSON.stringify(slug))
    return { props: { multisigAddress } };
}


export default withZkLoginSessionRequired( ({session, multisigAddress} : {session: any, multisigAddress: string}) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const router = useRouter();
    const [passkeys, setPasskeys] = useState<any[]>([]);
    const [error, setError] = useState("");
    const [finished, setFinished] = useState(false);
    const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
    const [challenge, setChallenge] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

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

    const fetchPasskeys = async () => {
        const response = await fetch(`${PASSKEY_RETRIEVE_BY_ADDRESS_API_ROUTE}`, {
          method: 'POST',
          body: JSON.stringify({ multisigAddress }),
          headers: {
            'Content-Type': 'application/json',
          },
        });
        const data = await response.json();
        console.log('passkeys', data);
        setPasskeys(data);
    };

    useEffect(() => {
        const fetchPasskeys = async () => {
          const response = await fetch(`${PASSKEY_RETRIEVE_BY_ADDRESS_API_ROUTE}`, {
            method: 'POST',
            body: JSON.stringify({ multisigAddress }),
            headers: {
              'Content-Type': 'application/json',
            },
          });
          const data = await response.json();
          console.log('passkeys', data);
          setPasskeys(data);
        };
        fetchPasskeys();
      }, [loading]);

    const createPasskeyRecord = async ( displayname: string, username: string, credential: any, 
        challenge: string, multisigAddress: string ) => {
        const result = await fetch(`${PASSKEY_CREATE_API_ROUTE}`, {
            method: "POST",
            body: JSON.stringify({ displayname, username, credential, challenge, multisigAddress, current_address: user.wallet }),
            headers: {
              "Content-Type": "application/json",
            },
          });
          //console.log('result', result);
          const data = await result.json();
          console.log('passkey record', data);
          return data
    }

    const createPasskeyKV = async ( passkey: any, multisigAddress: string ) => {
        const result = await fetch(`${PASSKEY_CREATE_KV_API_ROUTE}`, {
            method: "POST",
            body: JSON.stringify({ passkey, multisigAddress }),
            headers: {
              "Content-Type": "application/json",
            },
          });
          const data = await result.json();
          console.log('passkey kv', data);
    }


    const createPasskey = async () => {
        const nanoid = customAlphabet(
            '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
            7
        )
        const username = 'swall-' + nanoid()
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
        let passkey = await createPasskeyRecord(displayname, username, credential, challenge as string, multisigAddress);
        console.log('passkey', JSON.stringify(passkey));
        await createPasskeyKV(passkey, multisigAddress);
       // await fetchPasskeys();
        setLoading(!loading);
    }

    // if(loading) {
    //     return <div>Creating Passkey...</div>
    // }

    return (
        <div>
            <h1>Create Passkey</h1>
            <p>Multisig Address: {multisigAddress}</p>
            <ul>
            <h3>Passkeys List in DB</h3>
            {/* {loading ? <div>Loading...</div> : passkeys.length > 0 ? passkeys.map((passkey) => (
                <li key={passkey.id} className="flex flex-row">
                <div className="px-5">id: {passkey.id}</div>
                <div className="px-5">username: {passkey.username}</div>
                <div className="px-5">displayname: {passkey.displayname}</div>
                </li>
            )) : <p>No passkeys found</p>}
            </ul> */}

            {passkeys.length > 0 ? passkeys.map((passkey) => (
                <li key={passkey.id} className="flex flex-row">
                <div className="px-5">id: {passkey.id}</div>
                <div className="px-5">username: {passkey.username}</div>
                <div className="px-5">displayname: {passkey.displayname}</div>
                </li>
            )) : <p>No passkeys found</p>}
            </ul>
            
            {isAvailable ? (
                <button onClick={createPasskey} className="bg-blue-600">Create Passkey</button>
            ): (<div>Passkey is not available</div>)}
            {error != null ? <pre>{error}</pre> : null}
            
            
        </div>
    )
})