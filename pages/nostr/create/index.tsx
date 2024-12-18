import { checkMultisigExists } from "client";
import { getMultisigKV } from "client/multisig";
import Loading from "components/loading";
import { NEW_NOSTR_IDENTIFIER, NOSTR_CREATE_ROUTE, PASSKEY_CREATE_ROUTE } from "const";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { useRouter } from "next/router";
import { useEffect } from "react";


export default withZkLoginSessionRequired( ({session} : {session: any}) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const router = useRouter();
    const redirect = router.query.redirectTo as string;
    const asPath = router.asPath;
    useEffect(() => {
        const checkMultisig = async () => {
            if (user && user.wallet) {
                // const multisig = await getMultisigKV(user.wallet);
                // if(multisig) {
                //     if (redirect && redirect.length > 0 && redirect !== asPath) { 
                //         window.location.replace(`${NOSTR_CREATE_ROUTE}/${multisig}?redirectTo=${redirect}&newNostr=true`);
                //     } else {
                //         window.location.replace(`${NOSTR_CREATE_ROUTE}/${multisig}?newNostr=true`);
                //     }
                // } else {
                //     if (redirect && redirect.length > 0 && redirect !== asPath) { 
                //         window.location.replace(`/redirect?redirectTo=${redirect}`);
                //     } else {
                //         window.location.replace(`/redirect`);
                //     }
                // }
                await checkMultisigExists(user.wallet, NOSTR_CREATE_ROUTE + '?' + NEW_NOSTR_IDENTIFIER + '=true', asPath)
            }
        }
        checkMultisig();
    }, [user]);

    return (
        <div>
            <Loading text="Loading Nostr..." />
        </div>
    )
})
