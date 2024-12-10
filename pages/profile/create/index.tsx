import { checkMultisigExists } from "client";
import { getMultisigKV } from "client/multisig";
import Loading from "components/loading";
import { PROFILE_CREATE_ROUTE } from "const";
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
            // const multisig = await getMultisigKV(user.wallet);
            // console.log('multisig', JSON.stringify(multisig))
            // if(multisig) {
            //     router.push(`/profile/create/${multisig}`);
            // } else {
            //     router.push(`/redirect?redirectTo=${asPath}`);
            // }
            if (user && user.wallet) {
                await checkMultisigExists(user.wallet, PROFILE_CREATE_ROUTE, asPath); 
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