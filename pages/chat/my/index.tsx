import { checkMultisigExists } from "client";
import { getMultisigKV } from "client/multisig";
import Loading from "components/loading";
import { CHANNEL_CREATE_ROUTE, CHAT_MY_ROUTE } from "const";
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
            if ( user && user.wallet) {
                // const multisig = await getMultisigKV(user.wallet);
                // if(multisig) {
                //     router.push(`${CHAT_MY_ROUTE}/${multisig}`);
                // } else {
                //     router.push(`/redirect?redirectTo=${asPath}`);
                // }
                await checkMultisigExists(user.wallet, CHAT_MY_ROUTE, asPath)
            }
        }
        checkMultisig();
    }, [user]);
    
    return (
        <div>
            <Loading text="Loading" />
        </div>
    )
})