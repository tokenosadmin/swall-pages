import { checkMultisigExists } from "client";
import { getMultisigKV } from "client/multisig";
import Loading from "components/loading";
import { NEW_PASSKEY_IDENTIFIER, PASSKEY_CREATE_ROUTE } from "const";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { useRouter } from "next/router";
import { useEffect } from "react";


export default withZkLoginSessionRequired( ({session} : {session: any}) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const router = useRouter();
    const redirect = router.query.redirectTo as string;
    const asPath = router.asPath;

    //const redirectTo = router.query.redirectTo as string
    
    useEffect(() => {
        // TODO: check if multisig exists based on user.wallet
        // if(user) {
        //     router.push(`/recover/add/${user.wallet}`);
        // }
        const checkMultisig = async () => {
            if (user && user.wallet) {
                const multisig = await getMultisigKV(user.wallet);
                console.log('multisig', multisig)
                if(multisig) {
                    if (redirect && redirect.length > 0 && redirect !== asPath) { 
                        window.location.replace(`${PASSKEY_CREATE_ROUTE}/${multisig}?redirectTo=${redirect}&${NEW_PASSKEY_IDENTIFIER}=true`);
                    } else {
                        window.location.replace(`${PASSKEY_CREATE_ROUTE}/${multisig}?${NEW_PASSKEY_IDENTIFIER}=true`);
                    }
                } else {
                    if (redirect && redirect.length > 0 && redirect !== asPath) { 
                        window.location.replace(`/redirect?redirectTo=${redirect}`);
                    } else {
                        window.location.replace(`/redirect`);
                    }
                }
               //await checkMultisigExists(user.wallet, PASSKEY_CREATE_ROUTE + '?' + NEW_PASSKEY_IDENTIFIER + '=true', asPath)
            }
        }
        checkMultisig();
    }, [user]);
    
    return (
        <div>
            <Loading text="Redirecting..." />
        </div>
    )
})