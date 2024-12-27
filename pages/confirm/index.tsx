import { checkMultisigExists } from "client";
import { getMultisigKV } from "client/multisig";
import Loading from "components/loading";
import { CHANNEL_CONFIRM_ROUTE, CONFIRM_ROUTE, NOSTR_CREATE_ROUTE, PASSKEY_CREATE_ROUTE } from "const";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { useRouter } from "next/router";
import { useEffect } from "react";


export default withZkLoginSessionRequired( ({session} : {session: any}) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const router = useRouter();
    const redirect = router.query.redirectTo as string;
    const asPath = router.asPath;
    
    useEffect(() => {
        // TODO: check if multisig exists based on user.wallet
        // if(user) {
        //     router.push(`/recover/add/${user.wallet}`);
        // }
        const checkMultisig = async () => {
            if (user && user.wallet) {
                // const multisig = await getMultisigKV(user.wallet);
                // //console.log('multisig', JSON.stringify(multisig))
                // if(multisig) {
                //     if (redirect && redirect.length > 0 && redirect !== asPath) { 
                //         router.push(`${CONFIRM_ROUTE}/${multisig}?redirectTo=${redirect}`);
                //     } else {
                //         router.push(`${CONFIRM_ROUTE}/${multisig}`);
                //     }
                // } else {
                //     router.push(`/recover/add/${user.wallet}`);
                // }
                await checkMultisigExists(user.wallet, CONFIRM_ROUTE, asPath)
            }
        }
        checkMultisig();
    }, [user]);

    return (
        <div>
            <Loading text="Loading..." />
        </div>
    )
})
