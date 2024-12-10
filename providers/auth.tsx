import { getProfileKV } from "client";
import { getMultisigKV } from "client/multisig";
import { getNostrKV } from "client/nostr";
import { getPasskeyKV } from "client/passkey";
import Loading from "components/loading";
import { AUTH_IDENTIFIER, CHANNEL_CREATE_ROUTE, CHANNEL_OVERVIEW_ROUTE, LOGIN_ROUTE, MAIN_CHANGE_IDENTIFIER, NEW_EMAIL1_IDENTIFIER, NEW_EMAIL2_IDENTIFIER, NEW_NOSTR_IDENTIFIER, NEW_PASSKEY_IDENTIFIER, NOSTR_CREATE_API_ROUTE, PASSKEY_CREATE_ROUTE, PROFILE_CREATE_ROUTE, RECOVERY_CREATE_ROUTE } from "const";
import { useZkLoginSession, withZkLoginSessionRequired } from "lib/zklogin/client";
import { GetServerSideProps } from "next";
import { useRouter } from "next/router";
import { escape } from "querystring";
import { useEffect, useState } from "react";


const AuthProvider = (props: { children: React.ReactNode }) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = useZkLoginSession();
    const router = useRouter();
    const asPath = router.asPath

    useEffect(() => {
        console.log('in auth provider', JSON.stringify(asPath))
        if (user && !user.wallet && !asPath.includes(LOGIN_ROUTE) 
            && !asPath.includes('banner') && asPath !== '/' && !asPath.includes('redirect')) {
           window.location.replace(`${LOGIN_ROUTE}?redirectTo=${asPath}`)
        }
    }, [user])

    
    return (
        <>
            {props.children}
        </>
    )
}

export default AuthProvider;