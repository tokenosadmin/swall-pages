import { getMultisigKV } from "client/multisig";
import { CHANNEL_EXPLORE_ROUTE, CHANNEL_OVERVIEW_ROUTE } from "const";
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
            if (user.wallet) {  
                const multisig = await getMultisigKV(user.wallet);
                if(multisig) {
                    window.location.replace(`${CHANNEL_OVERVIEW_ROUTE}/${multisig}`);
                } else {
                    window.location.replace(`/redirect?redirectTo=${asPath}`);
                }
            }
        }
        checkMultisig();
    }, [user]);
    
    return (
        <div>
            <h1>Loading Channel</h1>
        </div>
    )
})