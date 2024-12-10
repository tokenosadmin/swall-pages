import { checkMultisigExists } from "client";
import { getMultisigKV } from "client/multisig";
import Loading from "components/loading";
import { NOSTR_IMPORT_ROUTE, PROFILE_CREATE_ROUTE } from "const";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { useRouter } from "next/router";
import { useEffect } from "react";

export default withZkLoginSessionRequired( ({session} : {session: any}) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const router = useRouter();
    const asPath = router.asPath;
    
    useEffect(() => {
        // TODO: check if multisig exists based on user.wallet
        const checkMultisig = async () => {
            if (user && user.wallet) {
                await checkMultisigExists(user.wallet, NOSTR_IMPORT_ROUTE, asPath)
            }
            // const multisig = await getMultisigKV(user.wallet);
            // if(multisig) {
            //     router.push(`${NOSTR_IMPORT_ROUTE}/${multisig}`);
            // } else {
            //     router.push(`/redirect?redirectTo=${asPath}`);
            // }
        }
        checkMultisig();
    }, [user]);
    
    return (
        <div>
            <Loading text="Loading address..."/>
        </div>
    )
})