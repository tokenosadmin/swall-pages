import { checkMultisigExists } from "client";
import Loading from "components/loading";
import { CAMPAIGN_CREATE_ROUTE, CAMPAIGN_MY_CAMPAIGNS_ROUTE, CHANNEL_CREATE_ROUTE, RECOVERY_CREATE_ROUTE } from "const";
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
            if (user && user.wallet) {
                await checkMultisigExists(user.wallet, CAMPAIGN_MY_CAMPAIGNS_ROUTE, asPath)
            }
        }
        checkMultisig();
    }, [user]);
    
    return (
        <Loading text="Loading..." />
    )
})