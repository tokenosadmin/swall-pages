import { checkMultisigExists } from "client";
import { getMultisigKV } from "client/multisig";
import Loading from "components/loading";
import { CHANNEL_EXPLORE_ROUTE } from "const";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { useRouter } from "next/router";
import { useEffect } from "react";

export default withZkLoginSessionRequired( ({session} : {session: any}) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const router = useRouter();
    const redirect = router.query.redirectTo;
    const asPath = router.asPath;
    
    useEffect(() => {
        // TODO: check if multisig exists based on user.wallet
        const checkMultisig = async () => {
            // const multisig = await getMultisigKV(user.wallet);
            // if(multisig) {
            //     window.location.replace(`${CHANNEL_EXPLORE_ROUTE}/${multisig}`);
            // } else {
            //     window.location.replace(`/redirect?redirectTo=${asPath}`);
            // }
            if (user && user.wallet) {
                await checkMultisigExists(user.wallet, CHANNEL_EXPLORE_ROUTE, asPath);
            }
        }
        checkMultisig();
    }, [user]);
    
    return (
        <div>
            <Loading text="Loading Explore Channels..." />
        </div>
    )
})