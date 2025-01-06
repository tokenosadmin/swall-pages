import { getMultisigKV } from "client/multisig";
import Loading from "components/loading";
import { WALLET_HISTORY_ROUTE} from "const";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { useRouter } from "next/router";
import { useEffect } from "react";
import { checkMultisigExists } from "~/client";

export default withZkLoginSessionRequired( ({session} : {session: any}) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const router = useRouter();
    const asPath = router.asPath;
    
    // useEffect(() => {
    //     // TODO: check if multisig exists based on user.wallet
    //     const checkMultisig = async () => {
    //         const multisig = await getMultisigKV(user.wallet);
    //         //console.log('in wallet index ', JSON.stringify(multisig.multisig))
    //         if (multisig) {
    //             router.push(`${WALLET_HISTORY_ROUTE}/${multisig}`);
    //         } else {
    //             router.push(`/redirect?redirectTo=${asPath}`);
    //         } 
    //     }
    //     checkMultisig();
    // }, [user]);
    useEffect(() => {
        // TODO: check if multisig exists based on user.wallet
        const checkMultisig = async () => {
            if (user && user.wallet) {

                await checkMultisigExists(user.wallet, WALLET_HISTORY_ROUTE, asPath);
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