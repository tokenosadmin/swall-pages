import { checkMultisigExists } from "client";
import { getMultisigKV } from "client/multisig";
import Loading from "components/loading";
import { LOGIN_ROUTE, RECOVERY_CREATE_ROUTE, WALLET_HOME_ROUTE } from "const";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { useRouter } from "next/router";
import { useEffect } from "react";

export default withZkLoginSessionRequired( ({session} : {session: any}) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const router = useRouter();
    const asPath = router.asPath;
   // const redirect = router.query.redirectTo;
    
    useEffect(() => {
        // TODO: check if multisig exists based on user.wallet
        const checkMultisig = async () => {
            if (user && user.wallet) {
                // const multisig = await getMultisigKV(user.wallet);
                // if (multisig) {
                //     router.push(`${WALLET_HOME_ROUTE}/${multisig}`);
                // } else {
                //     router.push(`/redirect?redirectTo=${asPath}`);
                // } 
                await checkMultisigExists(user.wallet, WALLET_HOME_ROUTE, asPath);
            }
        }
        checkMultisig();
    }, [user]);
    
    return (
        <div>
            <Loading text="Loading address..."/>
        </div>
    )
})