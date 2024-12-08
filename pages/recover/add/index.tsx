import { getMultisigKV } from "client/multisig";
import Loading from "components/loading";
import { AUTH_IDENTIFIER, MAIN_CHANGE_IDENTIFIER, NEW_EMAIL1_IDENTIFIER, NEW_EMAIL2_IDENTIFIER, RECOVERY_CREATE_ROUTE } from "const";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { useRouter } from "next/router";
import { useEffect } from "react";

export default withZkLoginSessionRequired( ({session} : {session: any}) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const router = useRouter();
    const redirect = router.query.redirectTo as string;
    const asPath = router.asPath;
    const email1 = router.query[NEW_EMAIL1_IDENTIFIER];
    const email2 = router.query[NEW_EMAIL2_IDENTIFIER];
    let mainChange = router.query[MAIN_CHANGE_IDENTIFIER];
    const auth = router.query[AUTH_IDENTIFIER];
    
    useEffect(() => {
        const checkMultisig = async () => {
            if (user && user.wallet) {
                if (email1) {
                    if (redirect && redirect.length > 0 && redirect !== asPath) { 
                        router.push(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?redirectTo=${redirect}&${NEW_EMAIL1_IDENTIFIER}=true`);
                    } else {
                        router.push(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?${NEW_EMAIL1_IDENTIFIER}=true`);
                    }
                } else if (email2) {
                    if (redirect && redirect.length > 0 && redirect !== asPath) { 
                        router.push(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?redirectTo=${redirect}&${NEW_EMAIL2_IDENTIFIER}=true`);
                    } else {
                        router.push(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?${NEW_EMAIL2_IDENTIFIER}=true`);
                    }
                } else if (mainChange) {
                    if (redirect && redirect.length > 0 && redirect !== asPath) { 
                        router.push(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?redirectTo=${redirect}&${MAIN_CHANGE_IDENTIFIER}=true`);
                    } else {
                        router.push(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?${MAIN_CHANGE_IDENTIFIER}=true`);
                    }
                } else {
                    if (redirect && redirect.length > 0 && redirect !== asPath) { 
                        router.push(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?redirectTo=${redirect}&${AUTH_IDENTIFIER}=true`);
                    } else {
                        router.push(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?${AUTH_IDENTIFIER}=true`);
                    }
                }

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