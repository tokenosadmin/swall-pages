import { getMultisigKV } from "client/multisig";
import { RECOVERY_CREATE_ROUTE } from "const";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { useRouter } from "next/router";
import { useEffect } from "react";

export default withZkLoginSessionRequired( ({session} : {session: any}) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const router = useRouter();
    const redirect = router.query.redirectTo as string;
    const asPath = router.asPath;
    const email1 = router.query.email1;
    const email2 = router.query.email2;
    const main = router.query.main
    
    useEffect(() => {
        // TODO: check if multisig exists based on user.wallet
        const checkMultisig = async () => {
            //const multisig = await getMultisigKV(user.wallet);
           // console.log('multisig', JSON.stringify(multisig))
           if (email1) {
            if (redirect && redirect.length > 0 && redirect !== asPath) { 
                router.push(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?redirectTo=${redirect}&email1=true`);
            } else {
                router.push(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?email1=true`);
            }
        } else if (email2) {
            if (redirect && redirect.length > 0 && redirect !== asPath) { 
                router.push(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?redirectTo=${redirect}&email2=true`);
            } else {
                router.push(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?email2=true`);
            }
        } else {
            if (redirect && redirect.length > 0 && redirect !== asPath) { 
                router.push(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?redirectTo=${redirect}&main=true`);
            } else {
                router.push(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?main=true`);
            }
            }
        }
        checkMultisig();
    }, [user]);
    
    return (
        <div>
            <h1>Loading Multisig Address</h1>
        </div>
    )
})