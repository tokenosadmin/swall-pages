import { getMultisigKV } from "client/multisig";
import { getNostrKV } from "client/nostr";
import { getPasskeyKV } from "client/passkey";
import { CHANNEL_CREATE_ROUTE, NOSTR_CREATE_API_ROUTE, PASSKEY_CREATE_ROUTE, PROFILE_CREATE_ROUTE, RECOVERY_CREATE_ROUTE } from "const";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { GetServerSideProps } from "next";
import { useRouter } from "next/router";
import { useEffect } from "react";


export default withZkLoginSessionRequired( ({ session } : { session: any }) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const router = useRouter();
    const asPath = router.asPath
    const redirect = router.query.redirectTo;
    const newEmail1 = router.query.newEmail1;
    const newEmail2 = router.query.newEmail2;
    const mainChange = router.query.mainChange;
    const auth = router.query.auth;
    useEffect(() => {
        // TODO: check if multisig exists based on user.wallet
        const checkOnboarding = async () => {
            const multisig = await getMultisigKV(user.wallet);
            console.log('in redirect checkOnboarding', JSON.stringify(multisig))
            if(multisig) {
                alert('Multisig alreadyexists')
                const passkey = await getPasskeyKV(multisig);
                if (passkey) {
                    alert('passkey alreadyexists')
                    const nostr = await getNostrKV(multisig);
                    if (nostr) {
                        alert('nostr alreadyexists')
                        if (newEmail1) {
                            if (redirect && redirect.length > 0 && redirect !== asPath) { 
                                router.push(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?redirectTo=${redirect}&newEmail1=true`);
                            } else {
                                router.push(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?email1=true`);
                            }
                        } else if (newEmail2) {
                            if (redirect && redirect.length > 0 && redirect !== asPath) { 
                                router.push(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?redirectTo=${redirect}&newEmail2=true`);
                            } else {
                                router.push(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?email2=true`);
                            }
                        } else if (mainChange) {
                            if (redirect && redirect.length > 0 && redirect !== asPath) { 
                                router.push(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?redirectTo=${redirect}&mainChange=true`);
                            } else {
                                router.push(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?mainChange=true`);
                            }
                        } else if (auth) {
                            // login
                            if (redirect && redirect.length > 0 && redirect !== asPath) { 
                                router.push(redirect as string);
                            } else {
                                router.push(`${PROFILE_CREATE_ROUTE}/${user.wallet}`);
                            }
                        } else {
                            console.error('no query params')
                        }
                        
                    } else {
                        if (redirect && redirect.length > 0 && redirect !== asPath) { 
                            router.push(`${NOSTR_CREATE_API_ROUTE}/${user.wallet}?redirectTo=${redirect}&newNostr=true`);
                        } else {
                            router.push(`${NOSTR_CREATE_API_ROUTE}/${user.wallet}?newNostr=true`);
                        }
                    }
                } else {
                    if (redirect && redirect.length > 0 && redirect !== asPath) { 
                        router.push(`${PASSKEY_CREATE_ROUTE}/${user.wallet}?redirectTo=${redirect}&newPasskey=true`);
                    } else {
                        router.push(`${PASSKEY_CREATE_ROUTE}/${user.wallet}?newPasskey=true`);
                    }
                }
            } else {
                if (newEmail1) {
                    if (redirect && redirect.length > 0 && redirect !== asPath) { 
                        router.push(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?redirectTo=${redirect}&newEmail1=true`);
                    } else {
                        router.push(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?email1=true`);
                    }
                } else if (newEmail2) {
                    if (redirect && redirect.length > 0 && redirect !== asPath) { 
                        router.push(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?redirectTo=${redirect}&newEmail2=true`);
                    } else {
                        router.push(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?email2=true`);
                    }
                } else if (mainChange) {
                    if (redirect && redirect.length > 0 && redirect !== asPath) { 
                        router.push(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?redirectTo=${redirect}&mainChange=true`);
                    } else {
                        router.push(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?mainChange=true`);
                    }
                } else if (auth) {
                    if (redirect && redirect.length > 0 && redirect !== asPath) { 
                        router.push(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?redirectTo=${redirect}&main=true`);
                    } else {
                        router.push(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?main=true`);
                    }
                } else {
                    console.error('no query params')
                }
            }
        }
        checkOnboarding();
    }, []);
    
    return (
        <div>
            <h1>Redirecting...</h1>
        </div>
    )
})