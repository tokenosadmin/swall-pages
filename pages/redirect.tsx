import { getMultisigKV } from "client/multisig";
import { getNostrKV } from "client/nostr";
import { getPasskeyKV } from "client/passkey";
import { CHANNEL_CREATE_ROUTE, NOSTR_CREATE_API_ROUTE, PASSKEY_CREATE_ROUTE, RECOVERY_CREATE_ROUTE } from "const";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { GetServerSideProps } from "next";
import { useRouter } from "next/router";
import { useEffect } from "react";

// export const getServerSideProps: GetServerSideProps = async (context: any) => {
//     console.log('in recover index ' + JSON.stringify(context.query))
//     let redirectTo = ''
//     if ( context.query.redirectTo ) {
//       redirectTo = context.query.redirectTo as string
//       console.log('in redirect redirectTo ' + redirectTo)
//     }
//     let email1 = ''
//     if ( context.query.email1 ) {
//         email1 = context.query.email1 as string
//         console.log('in email1 ' + email1)
//     }
//     return { props: { redirectTo : redirectTo, email1 : email1 } };
//}
// export const getServerSideProps: GetServerSideProps = async (context) => {
//     // console.log('in redirect ' + JSON.stringify(context.query.redirectTo))
//     // const { redirectTo } = context.query.redirectTo
//      let redirectTo = ''
//      if ( context.query.redirectTo ) {
//        redirectTo = context.query.redirectTo as string
//        console.log('in redirect redirectTo ' + redirectTo)
//      }
//      return {props: { redirectTo } }
// }


export default withZkLoginSessionRequired( ({ session } : { session: any }) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const router = useRouter();
    const asPath = router.asPath
    const redirect = router.query.redirectTo;
    const email1 = router.query.email1;
    const email2 = router.query.email2;
    const main = router.query.main;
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
                        if (redirect && redirect.length > 0 && redirect !== asPath) { 
                            router.push(redirect as string);
                        } else {
                            router.push(`${CHANNEL_CREATE_ROUTE}/${user.wallet}`);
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
                if (email1) {
                    if (redirect && redirect.length > 0 && redirect !== asPath) { 
                        router.push(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?redirectTo=${redirect}&email1=true`);
                    } else {
                        router.push(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?email1=true`);
                    }
                } else if (email2) {
                    if (redirect && redirect.length > 0 && redirect !== asPath) { 
                        router.push(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?redirectTo=${redirect}&email2=true`);
                    } else {
                        router.push(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?email2=true`);
                    }
                } else {
                    if (redirect && redirect.length > 0 && redirect !== asPath) { 
                        router.push(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?redirectTo=${redirect}&main=true`);
                    } else {
                        router.push(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?main=true`);
                    }
                }
            }
        }
        checkOnboarding();
    }, [user]);
    
    return (
        <div>
            <h1>Redirecting...</h1>
        </div>
    )
})