import { checkMultisigExists } from "client";
import { getMultisigKV } from "client/multisig";
import Loading from "components/loading";
import { PROFILE_CREATE_ROUTE, PROFILE_DETAILS_ROUTE, SETTINGS_RELAY_ROUTE } from "const";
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
                // const multisig = await getMultisigKV(user.wallet);
                // // console.log('multisig', JSON.stringify(multisig))
                // if(multisig) {
                //     router.push(`${SETTINGS_RELAY_ROUTE}/${multisig}`);
                // } else {
                //     router.push(`/redirect?redirectTo=${asPath}`);
                // }
                await checkMultisigExists(user.wallet, SETTINGS_RELAY_ROUTE, asPath);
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