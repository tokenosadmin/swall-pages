import { checkMultisigExists } from "client";
import { getMultisigKV } from "client/multisig";
import Loading from "components/loading";
import { CHANNEL_CREATE_ROUTE, RECOVERY_CREATE_ROUTE } from "const";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { useRouter } from "next/router";
import { useEffect } from "react";
import { checkAuthRecoveryExists } from "utils";

export default withZkLoginSessionRequired( ({session} : {session: any}) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const router = useRouter();
    const redirect = router.query.redirectTo;
    const asPath = router.asPath;
    
    useEffect(() => {
        // TODO: check if multisig exists based on user.wallet
        const checkMultisig = async () => {
            // if (user.wallet) {
            //     const multisig = await getMultisigKV(user.wallet);
            //     if(multisig) {
            //         window.location.replace(`${CHANNEL_CREATE_ROUTE}/${multisig}`);
            //     } else {
            //         window.location.replace(`${RECOVERY_CREATE_ROUTE}?redirectTo=${asPath}`);
            //     }
            // }
            if (user.wallet) {
                await checkMultisigExists(user.wallet, CHANNEL_CREATE_ROUTE, asPath)
            }
        }
        checkMultisig();
    }, [user]);
    
    return (
        <Loading text="Loading..." />
    )
})